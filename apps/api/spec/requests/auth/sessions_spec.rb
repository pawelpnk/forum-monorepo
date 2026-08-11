RSpec.describe 'Auth sessions', type: :request do
  describe 'POST /sign_in' do
    let(:password) { 'password123' }
    let(:user) { create(:user, password: password, password_confirmation: password) }

    context 'with valid credentials' do
      it 'returns user and access token' do
        sign_in

        expect(response).to have_http_status(:ok)
        expect(response_json['user']).to include('id' => user.id, 'email' => user.email)
        expect(response_json['user']).to include('username' => user.username)
        expect(response_json['access_token']).to be_present
      end

      it 'returns access token expiration' do
        sign_in

        expect(response_json['expires_at']).to be_present
      end

      it 'allows existing users without a recorded terms acceptance timestamp' do
        expect(user.terms_accepted_at).to be_nil

        sign_in

        expect(response).to have_http_status(:ok)
        expect(response_json['user']).to include('id' => user.id)
      end

      it 'sets refresh token cookie and omits refresh token from json' do
        sign_in

        expect(response_json).not_to have_key('refresh_token')
        expect(response.cookies['refresh_token']).to be_present
      end
    end

    context 'with HTTP-compatible cookie settings' do
      around do |example|
        with_cookie_env(secure: 'false', same_site: 'lax') { example.run }
      end

      it 'sets a non-secure Lax refresh token cookie' do
        sign_in

        set_cookie = response.headers['Set-Cookie']
        expect(set_cookie).to be_present

        cookie_attributes = set_cookie.split(';').map { |attribute| attribute.strip.downcase }

        expect(cookie_attributes).not_to include('secure')
        expect(cookie_attributes).to include('samesite=lax')
      end

      it 'refreshes the session with the cookie present' do
        sign_in
        post '/refresh'

        expect(response).to have_http_status(:ok)
        expect(response_json['access_token']).to be_present
      end
    end

    context 'with APP_PROTOCOL set to http' do
      around do |example|
        with_cookie_env(secure: nil, same_site: 'lax', app_protocol: 'http') { example.run }
      end

      it 'sets a non-secure refresh token cookie' do
        sign_in

        cookie_attributes = response.headers['Set-Cookie'].split(';').map { |attribute| attribute.strip.downcase }

        expect(cookie_attributes).not_to include('secure')
        expect(cookie_attributes).to include('samesite=lax')
      end
    end

    context 'with APP_PROTOCOL set to https' do
      let(:https_request_env) { { 'HTTPS' => 'on', 'rack.url_scheme' => 'https' } }

      around do |example|
        with_cookie_env(secure: nil, same_site: 'lax', app_protocol: 'https') { example.run }
      end

      it 'sets a secure refresh token cookie' do
        sign_in(env: https_request_env)

        expect(response).to have_http_status(:ok)

        set_cookie = response.headers['Set-Cookie']
        expect(set_cookie).to be_present

        cookie_attributes = set_cookie.split(';').map { |attribute| attribute.strip.downcase }

        expect(cookie_attributes).to include('secure')
        expect(cookie_attributes).to include('samesite=lax')
      end
    end

    context 'with secure cookie settings' do
      around do |example|
        with_cookie_env(secure: 'true', same_site: 'lax') { example.run }
      end

      it 'keeps the access token response independent of secure cookie settings' do
        sign_in

        expect(response).to have_http_status(:ok)
        expect(response_json['access_token']).to be_present
        expect(response_json['user']).to include('id' => user.id, 'email' => user.email)
        expect(response_json).not_to have_key('refresh_token')
      end
    end

    context 'with invalid credentials' do
      it 'returns unauthorized for invalid credentials' do
        user
        sign_in(password: 'wrong-password')
        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'invalid_credentials', 'message' => 'Invalid email or password')
        expect(response.cookies['refresh_token']).to be_blank
      end
    end

    context 'with unknown email' do
      it 'returns unauthorized for unknown email' do
        sign_in(email: 'missing@example.com')

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'invalid_credentials', 'message' => 'Invalid email or password')
      end
    end
  end

  describe 'DELETE /sign_out' do
    let(:password) { 'password123' }
    let(:user) { create(:user, password: password, password_confirmation: password) }

    context 'with valid session' do
      it 'revokes current session and clears refresh token cookie' do
        session = sign_in
        sign_out

        expect(response).to have_http_status(:no_content)
        expect(session.reload.revoked_at).to be_present
        expect(response.cookies['refresh_token']).to be_blank
      end
    end

    context 'with invalid session' do
      it 'returns unauthorized and clears cookie when session is invalid' do
        session = sign_in
        session.destroy!
        sign_out
        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'unauthorized', 'message' => 'Invalid or expired session')
        expect(response.cookies['refresh_token']).to be_blank
      end
    end

    context 'with missing session' do
      it 'returns unauthorized when refresh token cookie is missing' do
        sign_out

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'unauthorized', 'message' => 'Invalid or expired session')
      end
    end
  end

  def sign_in(email: user.email, password: self.password, env: nil)
    request_options = { params: { email: email, password: password } }
    request_options[:env] = env if env.present?

    post '/sign_in', **request_options
    UserSession.order(:id).last
  end

  def sign_out
    delete '/sign_out'
  end

  def with_cookie_env(secure:, same_site:, app_protocol: nil)
    previous_secure = ENV['COOKIE_SECURE']
    previous_same_site = ENV['COOKIE_SAME_SITE']
    previous_app_protocol = ENV['APP_PROTOCOL']
    ENV['COOKIE_SECURE'] = secure
    ENV['COOKIE_SAME_SITE'] = same_site
    ENV['APP_PROTOCOL'] = app_protocol

    yield
  ensure
    ENV['COOKIE_SECURE'] = previous_secure
    ENV['COOKIE_SAME_SITE'] = previous_same_site
    ENV['APP_PROTOCOL'] = previous_app_protocol
  end
end
