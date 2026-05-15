# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe 'UserFollowsController', type: :request do
  let(:user) { create(:user) }
  let(:followed_user) { create(:user, username: 'alice', email: 'alice@example.com') }
  let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }

  describe 'POST /user_follows' do
    it 'user can follow another user' do
      expect do
        post '/user_follows', params: user_follow_params(followed_user.id), headers: headers
      end.to change(UserFollow, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response_json['user']).to include(
        'id' => followed_user.id,
        'username' => 'alice',
        'role' => 'member',
        'url' => '/users/alice'
      )
      expect(response_json['user']).to have_key('followed_at')
      expect(response_json['user']).not_to have_key('email')
    end

    it 'user cannot follow self' do
      expect do
        post '/user_follows', params: user_follow_params(user.id), headers: headers
      end.not_to change(UserFollow, :count)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('message' => 'You cannot follow yourself')
    end

    it 'guest cannot follow' do
      expect do
        post '/user_follows', params: user_follow_params(followed_user.id)
      end.not_to change(UserFollow, :count)

      expect_api_error(code: 'unauthorized', status: :unauthorized)
    end

    it 'duplicate follow does not duplicate' do
      create(:user_follow, follower: user, followed: followed_user)

      expect do
        post '/user_follows', params: user_follow_params(followed_user.id), headers: headers
      end.not_to change(UserFollow, :count)

      expect(response).to have_http_status(:ok)
    end

    it 'enforces max 20 followed users' do
      create_list(:user, 20).each do |target_user|
        create(:user_follow, follower: user, followed: target_user)
      end

      expect do
        post '/user_follows', params: user_follow_params(followed_user.id), headers: headers
      end.not_to change(UserFollow, :count)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('message' => 'User follow limit reached')
    end
  end

  describe 'DELETE /user_follows' do
    it 'user can unfollow' do
      create(:user_follow, follower: user, followed: followed_user)

      expect do
        delete '/user_follows', params: user_follow_params(followed_user.id), headers: headers
      end.to change(UserFollow, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end
  end

  describe 'GET /user_follows' do
    it 'lists followed users without exposing email' do
      create(:user_follow, follower: user, followed: followed_user)

      get '/user_follows', headers: headers

      expect(response).to have_http_status(:ok)
      expect(response_json['users']).to contain_exactly(
        a_hash_including(
          'id' => followed_user.id,
          'username' => 'alice',
          'role' => 'member',
          'url' => '/users/alice'
        )
      )
      expect(response_json['users'].first).to have_key('followed_at')
      expect(response_json['users'].first).not_to have_key('email')
    end
  end

  def user_follow_params(followed_id)
    {
      user_follow: {
        followed_id: followed_id
      }
    }
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
