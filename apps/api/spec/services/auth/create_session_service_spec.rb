RSpec.describe Auth::CreateSessionService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        email: email,
        password: password,
        refresh_token: refresh_token
      ).call
    end

    let(:actual_password) { 'password123' }
    let(:password) { actual_password }
    let(:email) { user.email }
    let(:refresh_token) { nil }
    let(:user) { create(:user, password: actual_password, password_confirmation: actual_password) }
    let(:login_guard_service) { instance_double(UserRestrictions::LoginGuardService, call: true) }
    let(:touch_last_seen_service) { instance_double(UserActivity::TouchLastSeenService, call: true) }

    before do
      allow(UserRestrictions::LoginGuardService).to receive(:new).and_return(login_guard_service)
      allow(UserActivity::TouchLastSeenService).to receive(:new).and_return(touch_last_seen_service)
    end

    context 'when the user is missing' do
      let(:email) { 'missing@example.com' }

      it 'returns invalid credentials' do
        expect(call_service).to eq(status: described_class::INVALID_CREDENTIALS)
      end
    end

    context 'when the password is invalid' do
      let(:password) { 'wrong-password' }

      it 'returns invalid credentials' do
        expect(call_service).to eq(status: described_class::INVALID_CREDENTIALS)
      end
    end

    it 'authenticates with a normalized email' do
      user
      service = described_class.new(email: " #{email.upcase} ", password: password, refresh_token: refresh_token)

      expect(service.call).to eq(status: described_class::AUTHENTICATED, user: user)
    end

    it 'calls the login guard for valid credentials' do
      call_service

      expect(UserRestrictions::LoginGuardService).to have_received(:new).with(user: user)
      expect(login_guard_service).to have_received(:call)
    end

    context 'when email two-factor authentication is enabled' do
      let(:user) do
        create(
          :user,
          password: actual_password,
          password_confirmation: actual_password,
          email_two_factor_enabled: true
        )
      end
      let(:refresh_token) { 'refresh-token' }
      let(:user_session) { create(:user_session, user: user) }
      let(:session_finder_service) { instance_double(Auth::SessionManagerFinderService, call: user_session) }
      let(:session_revoker_service) { instance_double(Auth::SessionManagerRevokerService, call: true) }
      let(:challenge) { build(:email_two_factor_challenge, user: user) }
      let(:create_challenge_service) do
        instance_double(
          EmailTwoFactor::CreateChallengeService,
          call: {
            challenge: challenge,
            challenge_token: 'login-challenge-token'
          }
        )
      end

      before do
        allow(Auth::SessionManagerFinderService).to receive(:new).and_return(session_finder_service)
        allow(Auth::SessionManagerRevokerService).to receive(:new).and_return(session_revoker_service)
        allow(EmailTwoFactor::CreateChallengeService).to receive(:new).and_return(create_challenge_service)
      end

      it 'revokes an existing refresh session' do
        call_service

        expect(Auth::SessionManagerFinderService).to have_received(:new).with('refresh-token')
        expect(Auth::SessionManagerRevokerService).to have_received(:new).with(user_session)
        expect(session_revoker_service).to have_received(:call)
      end

      it 'creates a login challenge' do
        call_service

        expect(EmailTwoFactor::CreateChallengeService).to have_received(:new).with(
          user: user,
          kind: EmailTwoFactor::CreateChallengeService::LOGIN_KIND
        )
        expect(create_challenge_service).to have_received(:call)
      end

      it 'returns a two-factor required payload' do
        expect(call_service).to eq(expected_two_factor_response(challenge))
      end

      it 'does not touch last seen' do
        call_service

        expect(UserActivity::TouchLastSeenService).not_to have_received(:new)
      end
    end

    context 'when email two-factor authentication is disabled' do
      it 'touches last seen' do
        call_service

        expect(UserActivity::TouchLastSeenService).to have_received(:new).with(user: user)
        expect(touch_last_seen_service).to have_received(:call)
      end

      it 'returns an authenticated response' do
        expect(call_service).to eq(status: described_class::AUTHENTICATED, user: user)
      end
    end
  end

  def expected_two_factor_response(challenge)
    {
      status: described_class::TWO_FACTOR_REQUIRED,
      payload: {
        two_factor_required: true,
        challenge_token: 'login-challenge-token',
        expires_at: challenge.expires_at
      }
    }
  end
end
