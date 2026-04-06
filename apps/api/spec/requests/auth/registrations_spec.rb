require 'rails_helper'

RSpec.describe 'POST /sign_up', type: :request do # rubocop:disable RSpec/EmptyExampleGroup
  # describe 'POST /sign_up' do
  #   it 'creates user and returns tokens' do
  #     expect do
  #       post '/sign_up', params: {
  #         user: {
  #           email: 'test@example.com',
  #           username: 'tester',
  #           password: 'password123',
  #           password_confirmation: 'password123'
  #         }
  #       }
  #     end.to change(User, :count).by(1).and change(UserSession, :count).by(1)

  #     expect(response).to have_http_status(:created)

  #     json = JSON.parse(response.body)

  #     expect(json['user']).to include(
  #       'id' => User.last.id,
  #       'email' => 'test@example.com',
  #       'username' => 'tester'
  #     )

  #     expect(json['access_token']).to be_present
  #     expect(json['refresh_token']).to be_present
  #   end

  #   it 'returns validation error for invalid params' do
  #     expect do
  #       post '/sign_up', params: {
  #         user: {
  #           email: '',
  #           username: '',
  #           password: '123',
  #           password_confirmation: '456'
  #         }
  #       }
  #     end.not_to change(User, :count)

  #     expect(response).to have_http_status(:unprocessable_entity)

  #     json = JSON.parse(response.body)

  #     expect(json['error']['code']).to eq('validation_error')
  #     expect(json['error']['details']).to be_present
  #   end

  #   it 'returns bad_request when user param is missing' do
  #     post '/sign_up', params: {}

  #     expect(response).to have_http_status(:bad_request)

  #     json = JSON.parse(response.body)

  #     expect(json['error']['code']).to eq('bad_request')
  #   end
  # end
end
