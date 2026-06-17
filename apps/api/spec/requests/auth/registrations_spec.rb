RSpec.describe 'POST /sign_up', type: :request do
  describe 'POST /sign_up' do
    let(:password) { 'password123' }
    let(:user_attributes) { attributes_for(:user, password: password, password_confirmation: password) }
    let(:sign_up_params) { { user: user_attributes } }
    let(:invalid_sign_up_params) do
      {
        user: {
          email: '',
          username: '',
          password: '123',
          password_confirmation: '456'
        }
      }
    end
    let(:normalizing_email) { " #{user_attributes[:email].upcase} ".strip.downcase }
    let(:normalizing_sign_up_params) do
      {
        user: user_attributes.merge(email: " #{user_attributes[:email].upcase} ")
      }
    end

    context 'with valid params' do
      it 'creates user and session' do
        expect { sign_up }.to change(User, :count).by(1).and change(UserSession, :count).by(1)
      end

      it 'returns created user and access token' do
        sign_up

        expect(response).to have_http_status(:created)
        expect(response_json['user']).to include('id' => User.last.id, 'email' => user_attributes[:email])
        expect(response_json['user']).to include('username' => user_attributes[:username])
        expect(response_json['access_token']).to be_present
      end

      it 'returns access token expiration' do
        sign_up

        expect(response_json['expires_at']).to be_present
      end

      it 'sets refresh token cookie and omits refresh token from json' do
        sign_up

        expect(response_json).not_to have_key('refresh_token')
        expect(response.cookies['refresh_token']).to be_present
      end

      it 'normalizes email before creating user' do
        sign_up(params: normalizing_sign_up_params)

        expect(response).to have_http_status(:created)
        expect(User.last.email).to eq(normalizing_email)
      end
    end

    context 'with invalid params' do
      it 'returns validation error for invalid params' do
        expect { sign_up(params: invalid_sign_up_params) }.not_to change(User, :count)
        expect_api_error(code: 'validation_error', status: :unprocessable_entity)
        expect(response_json['error']['details']).to be_present
      end
    end

    context 'with missing params' do
      it 'returns bad request when user param is missing' do
        sign_up(params: {})

        expect_api_error(code: 'bad_request', status: :bad_request)
      end
    end
  end

  def sign_up(params: sign_up_params)
    post '/sign_up', params: params
  end
end
