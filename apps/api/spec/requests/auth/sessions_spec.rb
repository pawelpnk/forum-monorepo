require 'rails_helper'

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

      it 'sets refresh token cookie and omits refresh token from json' do
        sign_in

        expect(response_json).not_to have_key('refresh_token')
        expect(response.cookies['refresh_token']).to be_present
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

  def sign_in(email: user.email, password: self.password)
    post '/sign_in', params: { email: email, password: password }
    UserSession.order(:id).last
  end

  def sign_out
    delete '/sign_out'
  end
end
