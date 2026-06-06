RSpec.describe 'Email two factor authentication', type: :request do
  let(:password) { 'password123' }
  let(:user) { create(:user, password: password, password_confirmation: password) }
  let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }

  describe 'POST /account/email_two_factor' do
    subject(:perform_request) { post '/account/email_two_factor', headers: headers }

    it 'creates an enable challenge and sends a demo mailbox code' do
      expect { perform_request }.to change(EmailTwoFactorChallenge, :count).by(1).and change(DemoEmail, :count).by(1)

      expect_challenge_response
      expect_latest_two_factor_email(kind: 'email_two_factor_enable', subject: 'Email 2FA Verification Code')
    end
  end

  describe 'POST /account/email_two_factor/confirm' do
    subject(:perform_request) do
      post '/account/email_two_factor/confirm',
           params: { two_factor: { challenge_token: challenge_token, code: code } },
           headers: headers
    end

    let(:challenge_token) { start_enable_challenge }
    let(:code) { email_code_for(user) }

    it 'enables email 2FA with the correct code' do
      expect { perform_request }.to change { user.reload.email_two_factor_enabled? }.from(false).to(true)

      expect(response).to have_http_status(:ok)
      expect(response_json['user']).to include('email_two_factor_enabled' => true)
      expect(EmailTwoFactorChallenge.last.completed_at).to be_present
    end

    context 'with wrong code' do
      let(:code) { wrong_code_for(email_code_for(user)) }

      it 'returns unauthorized and keeps email 2FA disabled' do
        perform_request

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'two_factor_code_invalid')
        expect(user.reload.email_two_factor_enabled?).to be(false)
        expect(EmailTwoFactorChallenge.last.attempts_count).to eq(1)
      end
    end
  end

  describe 'DELETE /account/email_two_factor' do
    subject(:perform_request) do
      delete '/account/email_two_factor',
             params: { two_factor: { password: submitted_password } },
             headers: headers
    end

    let(:submitted_password) { password }

    before do
      user.update!(email_two_factor_enabled: true)
    end

    it 'disables email 2FA with the current password' do
      expect { perform_request }.to change { user.reload.email_two_factor_enabled? }.from(true).to(false)

      expect(response).to have_http_status(:ok)
      expect(response_json['user']).to include('email_two_factor_enabled' => false)
    end

    context 'with wrong password' do
      let(:submitted_password) { 'wrong-password' }

      it 'returns unauthorized and keeps email 2FA enabled' do
        perform_request

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'invalid_password')
        expect(user.reload.email_two_factor_enabled?).to be(true)
      end
    end
  end

  describe 'POST /sign_in' do
    subject(:perform_request) { post '/sign_in', params: { email: user.email, password: password } }

    context 'when email 2FA is disabled' do
      it 'returns the existing access token response' do
        perform_request

        expect(response).to have_http_status(:ok)
        expect(response_json['access_token']).to be_present
        expect(response_json['user']).to include('id' => user.id)
        expect(response_json).not_to include('two_factor_required')
      end
    end

    context 'when email 2FA is enabled' do
      before do
        user.update!(email_two_factor_enabled: true)
      end

      it 'requires a challenge and does not issue a session' do
        expect { perform_request }.to change(EmailTwoFactorChallenge, :count).by(1).and change(DemoEmail, :count).by(1)

        expect_two_factor_required_response
      end
    end
  end

  describe 'POST /two_factor/verify' do
    subject(:perform_request) do
      post '/two_factor/verify',
           params: { two_factor: { challenge_token: challenge_token, code: code } }
    end

    let(:challenge_token) { start_login_challenge }
    let(:code) { email_code_for(user) }

    it 'verifies the challenge and returns a session' do
      expect { perform_request }.to change(UserSession, :count).by(1)

      expect_authenticated_two_factor_response
    end

    context 'with wrong code' do
      let(:code) { wrong_code_for(email_code_for(user)) }

      it 'returns unauthorized and increments attempts' do
        perform_request

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'two_factor_code_invalid')
        expect(EmailTwoFactorChallenge.last.attempts_count).to eq(1)
      end
    end

    context 'when challenge is expired' do
      before do
        challenge_token
        EmailTwoFactorChallenge.last.update!(expires_at: 1.minute.ago)
      end

      it 'returns unauthorized' do
        perform_request

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'two_factor_challenge_invalid')
      end
    end

    context 'when challenge was already used' do
      before do
        perform_request
      end

      it 'does not allow reuse' do
        post '/two_factor/verify',
             params: { two_factor: { challenge_token: challenge_token, code: code } }

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'two_factor_challenge_invalid')
      end
    end

    context 'when attempts are exhausted' do
      it 'rejects the challenge even with the correct code' do
        exhaust_challenge_attempts

        perform_request

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'two_factor_challenge_invalid')
        expect(EmailTwoFactorChallenge.last.attempts_count).to eq(EmailTwoFactorChallenge::MAX_ATTEMPTS)
      end
    end
  end

  describe 'POST /two_factor/resend' do
    subject(:perform_request) do
      post '/two_factor/resend',
           params: { two_factor: { challenge_token: challenge_token } }
    end

    let(:challenge_token) { start_login_challenge }
    let(:challenge) { EmailTwoFactorChallenge.last }

    before do
      challenge_token
      EmailTwoFactorChallenge.last.update!(updated_at: 31.seconds.ago)
    end

    it 'regenerates the code and sends another demo email' do
      previous_digest = challenge.code_digest

      expect { perform_request }.to change(DemoEmail, :count).by(1)

      expect_resend_response(previous_digest)
    end

    context 'when inside the cooldown window' do
      before do
        EmailTwoFactorChallenge.last.update!(updated_at: 1.second.ago)
      end

      it 'returns validation error' do
        perform_request

        expect(response).to have_http_status(:unprocessable_entity)
        expect(response_json['error']).to include('code' => 'validation_error')
      end
    end
  end

  def start_enable_challenge
    post '/account/email_two_factor', headers: headers
    response_json['challenge_token']
  end

  def start_login_challenge
    user.update!(email_two_factor_enabled: true)
    post '/sign_in', params: { email: user.email, password: password }
    response_json['challenge_token']
  end

  def email_code_for(user)
    DemoEmail.where(recipient_email: user.email).latest.first.body_text.match(/\b(\d{6})\b/)[1]
  end

  def wrong_code_for(code)
    code == '000000' ? '111111' : '000000'
  end

  def expect_challenge_response
    expect(response).to have_http_status(:ok)
    expect(response_json['challenge_token']).to be_present
    expect(response_json['expires_at']).to be_present
    expect(email_code_for(user)).to match(/\A\d{6}\z/)
  end

  def expect_latest_two_factor_email(kind:, subject:)
    expect(DemoEmail.latest.first).to have_attributes(
      recipient_email: user.email,
      kind: kind,
      subject: subject
    )
  end

  def expect_two_factor_required_response
    expect(response).to have_http_status(:ok)
    expect(response_json).to include('two_factor_required' => true)
    expect(response_json['challenge_token']).to be_present
    expect(response_json['access_token']).to be_blank
    expect(response.cookies['refresh_token']).to be_blank
  end

  def expect_authenticated_two_factor_response
    expect(response).to have_http_status(:ok)
    expect(response_json['access_token']).to be_present
    expect(response_json['user']).to include('id' => user.id, 'email_two_factor_enabled' => true)
    expect(response.cookies['refresh_token']).to be_present
    expect(EmailTwoFactorChallenge.last.completed_at).to be_present
  end

  def exhaust_challenge_attempts
    5.times do
      post '/two_factor/verify',
           params: { two_factor: { challenge_token: challenge_token, code: wrong_code_for(code) } }
    end
  end

  def expect_resend_response(previous_digest)
    expect(response).to have_http_status(:ok)
    expect(response_json['challenge_token']).to eq(challenge_token)
    expect(challenge.reload.code_digest).not_to eq(previous_digest)
    expect(DemoEmail.latest.first).to have_attributes(
      recipient_email: user.email,
      kind: 'email_two_factor_login'
    )
  end
end
