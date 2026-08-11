RSpec.describe 'POST /sign_up', type: :request do
  include ActiveSupport::Testing::TimeHelpers

  describe 'POST /sign_up' do
    let(:password) { 'password123' }
    let(:user_attributes) do
      attributes_for(:user, password: password, password_confirmation: password)
        .merge(terms_accepted: true)
    end
    let(:sign_up_params) { { user: user_attributes } }
    let(:invalid_sign_up_params) do
      {
        user: {
          email: '',
          username: '',
          password: '123',
          password_confirmation: '456',
          terms_accepted: true
        }
      }
    end
    let(:normalizing_email) { " #{user_attributes[:email].upcase} ".strip.downcase }
    let(:normalizing_sign_up_params) do
      {
        user: user_attributes.merge(email: " #{user_attributes[:email].upcase} ")
      }
    end
    let(:current_time) { Time.zone.local(2026, 8, 10, 12, 0, 0) }
    let(:client_timestamp_sign_up_params) do
      {
        user: user_attributes.merge(terms_accepted_at: 1.year.ago.iso8601)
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

      it 'accepts mixed-case example.com email domains' do
        sign_up(
          params: {
            user: user_attributes.merge(email: 'Tester42@Example.COM')
          }
        )

        expect(response).to have_http_status(:created)
        expect(User.last.email).to eq('tester42@example.com')
      end

      it 'stores terms accepted at server time' do
        travel_to(current_time) { sign_up }

        expect(User.last.terms_accepted_at).to eq(current_time)
      end

      it 'ignores a client-provided terms accepted timestamp' do
        travel_to(current_time) { sign_up(params: client_timestamp_sign_up_params) }

        expect(User.last.terms_accepted_at).to eq(current_time)
      end
    end

    context 'with invalid params' do
      it 'returns validation error for invalid params' do
        expect { sign_up(params: invalid_sign_up_params) }.not_to change(User, :count)
        expect_api_error(code: 'validation_error', status: :unprocessable_entity)
        expect(response_json['error']['details']).to be_present
      end

      it 'rejects non-example.com emails' do
        expect do
          sign_up(params: { user: user_attributes.merge(email: 'foo@gmail.com') })
        end.not_to change(User, :count)

        expect_api_error(code: 'validation_error', status: :unprocessable_entity)
        expect(response_json['error']['details']).to include(
          'email' => [ 'must use the example.com domain' ]
        )
      end

      it 'rejects subdomains of example.com' do
        expect do
          sign_up(params: { user: user_attributes.merge(email: 'foo@sub.example.com') })
        end.not_to change(User, :count)

        expect_api_error(code: 'validation_error', status: :unprocessable_entity)
        expect(response_json['error']['details']).to include(
          'email' => [ 'must use the example.com domain' ]
        )
      end

      it 'rejects missing terms acceptance' do
        expect do
          sign_up(params: { user: user_attributes.except(:terms_accepted) })
        end.not_to change(User, :count)

        expect_api_error(code: 'validation_error', status: :unprocessable_entity)
        expect(response_json['error']['details']).to include(
          'terms_accepted' => [ 'must be accepted' ]
        )
      end

      it 'rejects false terms acceptance' do
        expect do
          sign_up(params: { user: user_attributes.merge(terms_accepted: false) })
        end.not_to change(User, :count)

        expect_api_error(code: 'validation_error', status: :unprocessable_entity)
        expect(response_json['error']['details']).to include(
          'terms_accepted' => [ 'must be accepted' ]
        )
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
