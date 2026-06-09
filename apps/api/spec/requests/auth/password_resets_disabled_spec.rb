RSpec.describe 'Password reset disabled', type: :request do
  describe 'POST /forgot_password' do
    subject(:perform_request) { post '/forgot_password', params: { email: 'user@example.com' } }

    it 'is not routable' do
      perform_request
      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'POST /password_resets' do
    subject(:perform_request) { post '/password_resets', params: { email: 'user@example.com' } }

    it 'is not routable' do
      perform_request
      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'GET /password_resets/:token' do
    subject(:perform_request) { get '/password_resets/test-token' }

    it 'is not routable' do
      perform_request
      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'PATCH /password_resets/:token' do
    subject(:perform_request) do
      patch '/password_resets/test-token',
            params: {
              password: 'password123',
              password_confirmation: 'password123'
            }
    end

    it 'is not routable' do
      perform_request
      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'POST /reset_password' do
    subject(:perform_request) do
      post '/reset_password',
           params: {
             token: 'test-token',
             password: 'password123',
             password_confirmation: 'password123'
           }
    end

    it 'is not routable' do
      perform_request
      expect(response).to have_http_status(:not_found)
    end
  end

  describe 'POST /sign_in' do
    subject(:perform_request) { post '/sign_in', params: { email: user.email, password: password } }

    let(:password) { 'password123' }
    let(:user) { create(:user, password: password, password_confirmation: password) }

    it 'keeps sign in working' do
      perform_request
      expect(response).to have_http_status(:ok)
      expect(response_json['access_token']).to be_present
    end
  end

  describe 'GET /demo_emails' do
    subject(:perform_request) { get '/demo_emails', headers: headers }

    let(:user) { create(:user) }
    let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:demo_email) { create(:demo_email, recipient_email: user.email, kind: 'email_2fa') }

    before do
      demo_email
    end

    it 'keeps demo mailbox working' do
      perform_request
      expect(response).to have_http_status(:ok)
      expect(response_json['demo_emails'].pluck('id')).to eq([ demo_email.id ])
    end
  end
end
