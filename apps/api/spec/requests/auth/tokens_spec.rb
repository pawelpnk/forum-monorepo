RSpec.describe 'Auth tokens', type: :request do
  describe 'POST /refresh' do
    let(:password) { 'password123' }
    let(:user) { create(:user, password: password, password_confirmation: password) }

    context 'with valid session' do
      it 'creates a new session and revokes the old one' do
        session = sign_in

        expect { refresh }.to change(UserSession, :count).by(1)
        expect(session.reload.revoked_at).to be_present
      end

      it 'returns user and access token' do
        sign_in
        refresh

        expect(response).to have_http_status(:ok)
        expect(response_json['user']).to include('id' => user.id, 'email' => user.email)
        expect(response_json['user']).to include('username' => user.username)
        expect(response_json['access_token']).to be_present
      end

      it 'returns access token expiration' do
        sign_in
        refresh

        expect(response_json['expires_at']).to be_present
      end

      it 'sets refresh token cookie and omits refresh token from json' do
        sign_in
        refresh

        expect(response_json).not_to have_key('refresh_token')
        expect(response.cookies['refresh_token']).to be_present
      end
    end

    context 'with missing session' do
      it 'returns unauthorized when refresh token cookie is missing' do
        refresh

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'unauthorized', 'message' => 'Invalid or expired session')
        expect(response.cookies['refresh_token']).to be_blank
      end
    end

    context 'with revoked session' do
      it 'returns unauthorized when session was revoked' do
        session = sign_in
        session.update!(revoked_at: Time.current)
        refresh
        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'unauthorized', 'message' => 'Invalid or expired session')
        expect(response.cookies['refresh_token']).to be_blank
      end
    end
  end

  def sign_in
    post '/sign_in', params: { email: user.email, password: password }
    UserSession.order(:id).last
  end

  def refresh
    post '/refresh'
  end
end
