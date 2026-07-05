RSpec.describe 'Users', type: :request do
  describe 'GET /users/:username' do
    let(:viewer) { create(:user) }
    let(:profile_user) { create(:user, username: 'alice', role: 'admin') }
    let(:category) { create(:category, name: 'Backend') }
    let(:older_topic) { create(:topic, user: profile_user, category: category, title: 'Older topic', created_at: 2.days.ago) }
    let(:newer_topic) { create(:topic, user: profile_user, category: category, title: 'Newer topic', created_at: 1.day.ago) }
    let(:older_post) { create(:post, user: profile_user, topic: older_topic, body: 'Older post body', created_at: 2.days.ago) }
    let(:newer_post) { create(:post, user: profile_user, topic: newer_topic, body: 'Newer post body for excerpt', created_at: 1.day.ago) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: viewer).call}" } }
    let(:expected_user_payload) do
      {
        'id' => profile_user.id,
        'username' => profile_user.username,
        'role' => 'admin',
        'online' => false,
        'last_seen_at' => nil,
        'reaction_score' => 1,
        'my_reaction' => 'like',
        'can_react' => true
      }
    end
    let(:expected_guest_follow_payload) do
      {
        'followed_by_current_user' => false,
        'can_follow' => false,
        'followers_count' => 1,
        'following_count' => 1
      }
    end
    let(:expected_authenticated_follow_payload) do
      {
        'followed_by_current_user' => true,
        'can_follow' => true,
        'followers_count' => 1,
        'following_count' => 0
      }
    end

    before do
      older_topic
      newer_topic
      older_post
      newer_post
      create(:reaction, user: viewer, reactable: profile_user, kind: 'like')
      create(:reaction, user: create(:user), reactable: profile_user, kind: 'like')
      create(:reaction, :dislike, user: create(:user), reactable: profile_user)
      create(:reaction, user: create(:user), reactable: newer_post, kind: 'like')
      create(:reaction, :dislike, user: create(:user), reactable: older_post)
    end

    it 'returns successful response for a public profile' do
      get "/users/#{profile_user.username}", headers: auth_headers

      expect(response).to have_http_status(:ok)
    end

    it 'builds show payload with username and current user' do
      stub_show_payload_builder_response(profile_user)

      get "/users/#{profile_user.username}"

      expect(Users::ShowPayloadBuilder).to have_received(:new).with(
        username: profile_user.username,
        current_user: nil
      )
    end

    it 'serializes the user returned by the show payload builder' do
      stub_show_payload_builder_response(profile_user)

      get "/users/#{profile_user.username}"

      expect(PublicUserBlueprint).to have_received(:render_as_hash).with(profile_user, current_user: nil)
      expect(response_json['user']).to eq('id' => profile_user.id, 'username' => profile_user.username)
    end

    it 'renders stats, recent topics, and recent posts from the show payload' do
      stub_show_payload_builder_response(profile_user)

      get "/users/#{profile_user.username}"

      expect(response_json).to include(
        'stats' => { 'topics_count' => 1, 'posts_count' => 2, 'posts_reaction_score' => 3 },
        'recent_topics' => [ { 'id' => 1, 'title' => 'Recent topic' } ],
        'recent_posts' => [ { 'id' => 2, 'excerpt' => 'Recent post' } ]
      )
    end

    it 'returns public user reaction data' do
      get "/users/#{profile_user.username}", headers: auth_headers

      expect(response_json['user']).to include(expected_user_payload)
    end

    it 'returns user follow flags and counts for guests' do
      create(:user_follow, follower: viewer, followed: profile_user)
      create(:user_follow, follower: profile_user, followed: viewer)

      get "/users/#{profile_user.username}"

      expect(response_json['user']).to include(expected_guest_follow_payload)
    end

    it 'returns followed_by_current_user for authenticated viewers' do
      create(:user_follow, follower: viewer, followed: profile_user)

      get "/users/#{profile_user.username}", headers: auth_headers

      expect(response_json['user']).to include(expected_authenticated_follow_payload)
    end

    it 'does not allow profile owner to follow self' do
      owner_headers = { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: profile_user).call}" }

      get "/users/#{profile_user.username}", headers: owner_headers

      expect(response_json['user']).to include(
        'followed_by_current_user' => false,
        'can_follow' => false
      )
    end

    it 'does not expose email' do
      get "/users/#{profile_user.username}"

      expect(response_json['user']).not_to have_key('email')
    end

    it 'returns profile presence fields' do
      profile_user.update!(last_seen_at: 2.minutes.ago)

      get "/users/#{profile_user.username}"

      expect(response_json['user']).to include('online' => true)
      expect(response_json['user']['last_seen_at']).to be_present
    end

    it 'returns topics_count, posts_count, and posts_reaction_score' do
      get "/users/#{profile_user.username}"

      expect(response_json['stats']).to eq(
        'topics_count' => 2,
        'posts_count' => 2,
        'posts_reaction_score' => 0
      )
    end

    it 'returns recent_topics newest first' do
      get "/users/#{profile_user.username}"

      expect(response_json['recent_topics'].map { |topic| topic['id'] }).to eq([
        newer_topic.id,
        older_topic.id
      ])
    end

    it 'returns recent_posts newest first' do
      get "/users/#{profile_user.username}"

      expect(response_json['recent_posts'].map { |post| post['id'] }).to eq([
        newer_post.id,
        older_post.id
      ])
    end
  end

  describe 'PUT /users/:username/reaction' do
    let(:profile_user) { create(:user, username: 'alice') }
    let(:reacting_user) { create(:user) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: reacting_user).call}" } }
    let(:reaction_params) { { reaction: { kind: 'like' } } }
    let(:reaction_show_payload) do
      {
        user: profile_user,
        stats: { topics_count: 1, posts_count: 2, posts_reaction_score: 3 },
        recent_topics: [ { id: 1, title: 'Recent topic' } ],
        recent_posts: [ { id: 2, excerpt: 'Recent post' } ]
      }
    end
    let(:serialized_reaction_user) { { id: profile_user.id, username: 'alice' } }
    let(:expected_reaction_response) do
      {
        'user' => { 'id' => profile_user.id, 'username' => 'alice' },
        'stats' => { 'topics_count' => 1, 'posts_count' => 2, 'posts_reaction_score' => 3 },
        'recent_topics' => [ { 'id' => 1, 'title' => 'Recent topic' } ],
        'recent_posts' => [ { 'id' => 2, 'excerpt' => 'Recent post' } ]
      }
    end
    let(:update_service) { instance_double(Users::Reactions::UpdateService, call: reaction_show_payload) }

    it 'guest cannot react to user' do
      put "/users/#{profile_user.username}/reaction", params: reaction_params

      expect(response).to have_http_status(:unauthorized)
      expect(response_json['error']).to include('code' => 'unauthorized')
    end

    it 'creates a like reaction for another user' do
      expect {
        put "/users/#{profile_user.username}/reaction", params: reaction_params, headers: auth_headers
      }.to change(Reaction, :count).by(1)
    end

    it 'returns updated reaction data after liking another user' do
      put "/users/#{profile_user.username}/reaction", params: reaction_params, headers: auth_headers

      expect(response_json['user']).to include(
        'reaction_score' => 1,
        'my_reaction' => 'like',
        'can_react' => true
      )
    end

    it 'keeps public user payload shape unchanged after reacting' do
      put "/users/#{profile_user.username}/reaction", params: reaction_params, headers: auth_headers

      expect(response_json['user'].keys).to match_array(expected_public_user_keys)
    end

    context 'when rendering raw reaction service payload' do
      before do
        allow(Users::Reactions::UpdateService).to receive(:new).and_return(update_service)
        allow(PublicUserBlueprint).to receive(:render_as_hash).and_return(serialized_reaction_user)

        put "/users/#{profile_user.username}/reaction", params: reaction_params, headers: auth_headers
      end

      it 'calls the reaction update flow' do
        expect(Users::Reactions::UpdateService).to have_received(:new).with(
          current_user: reacting_user,
          username: profile_user.username,
          kind: 'like'
        )
      end

      it 'renders the returned user through public user blueprint' do
        expect(PublicUserBlueprint).to have_received(:render_as_hash).with(
          profile_user,
          current_user: reacting_user
        )
      end

      it 'preserves the final response shape' do
        expect(response_json).to eq(expected_reaction_response)
      end
    end

    it 'renders the reaction response without reloading the profile user' do
      allow(User).to receive(:find_by!).and_call_original
      allow(User).to receive(:find_by!).with(username: profile_user.username).and_return(profile_user)
      allow(profile_user).to receive(:reload).and_raise('profile_user.reload should not be called')

      put "/users/#{profile_user.username}/reaction", params: reaction_params, headers: auth_headers

      expect(response_json['user']).to include('reaction_score' => 1, 'my_reaction' => 'like')
    end

    it 'authenticated user can dislike another user' do
      put "/users/#{profile_user.username}/reaction", params: { reaction: { kind: 'dislike' } }, headers: auth_headers

      expect(profile_user.reload.reactions.last).to be_dislike
      expect(response_json['user']).to include('reaction_score' => -1, 'my_reaction' => 'dislike')
    end

    it 'same reaction toggles off' do
      create(:reaction, user: reacting_user, reactable: profile_user, kind: 'like')

      expect {
        put "/users/#{profile_user.username}/reaction", params: reaction_params, headers: auth_headers
      }.to change(Reaction, :count).by(-1)

      expect(response_json['user']).to include('reaction_score' => 0, 'my_reaction' => nil)
    end

    it 'opposite reaction switches' do
      create(:reaction, user: reacting_user, reactable: profile_user, kind: 'like')

      put "/users/#{profile_user.username}/reaction", params: { reaction: { kind: 'dislike' } }, headers: auth_headers

      expect(profile_user.reload.reactions.find_by(user: reacting_user)).to be_dislike
    end

    it 'self reaction returns forbidden' do
      self_headers = { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: profile_user).call}" }

      put "/users/#{profile_user.username}/reaction", params: reaction_params, headers: self_headers

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('code' => 'forbidden', 'message' => 'You cannot react to yourself')
    end
  end

  def expected_public_user_keys
    %w[
      id username role avatar_url online last_seen_at
      reaction_score my_reaction can_react
      followed_by_current_user can_follow
      followers_count following_count
    ]
  end

  def stub_show_payload_builder_response(profile_user)
    show_payload_builder = instance_double(Users::ShowPayloadBuilder, call: show_payload(profile_user))

    allow(Users::ShowPayloadBuilder).to receive(:new).and_return(show_payload_builder)
    allow(PublicUserBlueprint).to receive(:render_as_hash).and_return(
      id: profile_user.id,
      username: profile_user.username
    )
  end

  def show_payload(profile_user)
    {
      user: profile_user,
      stats: { topics_count: 1, posts_count: 2, posts_reaction_score: 3 },
      recent_topics: [ { id: 1, title: 'Recent topic' } ],
      recent_posts: [ { id: 2, excerpt: 'Recent post' } ]
    }
  end
end
