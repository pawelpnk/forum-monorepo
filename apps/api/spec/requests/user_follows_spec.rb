# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe 'UserFollowsController', type: :request do
  let(:user) { create(:user) }
  let(:followed_user) { create(:user, username: 'alice', email: 'alice@example.com') }
  let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
  let(:user_follow) { create(:user_follow, follower: user, followed: followed_user) }
  let(:follow_limit_records) do
    create_list(:user, 20).map do |target_user|
      create(:user_follow, follower: user, followed: target_user)
    end
  end

  describe 'POST /user_follows' do
    it 'calls create response service and renders its response' do
      stub_create_response_service(status: :created)

      post '/user_follows', params: user_follow_params(followed_user.id), headers: headers

      expect_create_response_service_with(followed_user.id.to_s)
      expect(response).to have_http_status(:created)
      expect(response_json).to eq('user' => { 'id' => followed_user.id })
    end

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
      user_follow

      expect do
        post '/user_follows', params: user_follow_params(followed_user.id), headers: headers
      end.not_to change(UserFollow, :count)

      expect(response).to have_http_status(:ok)
    end

    it 'enforces max 20 followed users' do
      follow_limit_records

      expect do
        post '/user_follows', params: user_follow_params(followed_user.id), headers: headers
      end.not_to change(UserFollow, :count)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('message' => 'User follow limit reached')
    end

    it 'accepts top-level params' do
      expect do
        post '/user_follows', params: top_level_user_follow_params(followed_user.id), headers: headers
      end.to change(UserFollow, :count).by(1)

      expect(response).to have_http_status(:created)
    end
  end

  describe 'DELETE /user_follows' do
    it 'user can unfollow' do
      user_follow

      expect do
        delete '/user_follows', params: user_follow_params(followed_user.id), headers: headers
      end.to change(UserFollow, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end

    it 'accepts top-level params' do
      user_follow

      expect do
        delete '/user_follows', params: top_level_user_follow_params(followed_user.id), headers: headers
      end.to change(UserFollow, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end
  end

  describe 'GET /user_follows' do
    it 'calls index response builder and renders its response' do
      stub_index_response_builder

      get '/user_follows', headers: headers

      expect(UserFollows::IndexResponseBuilder).to have_received(:new).with(user: user)
      expect(response_json).to eq('users' => [ { 'id' => followed_user.id } ])
    end

    it 'lists followed users without exposing email' do
      user_follow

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

  def top_level_user_follow_params(followed_id)
    { followed_id: followed_id }
  end

  def stub_create_response_service(status:)
    response_service = instance_double(
      UserFollows::CreateResponseService,
      call: { payload: { user: { id: followed_user.id } }, status: status }
    )

    allow(UserFollows::CreateResponseService).to receive(:new).and_return(response_service)
  end

  def expect_create_response_service_with(followed_id)
    expect(UserFollows::CreateResponseService).to have_received(:new).with(
      user: user,
      followed_id: followed_id
    )
  end

  def stub_index_response_builder
    response_builder = instance_double(
      UserFollows::IndexResponseBuilder,
      call: { users: [ { id: followed_user.id } ] }
    )

    allow(UserFollows::IndexResponseBuilder).to receive(:new).and_return(response_builder)
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
