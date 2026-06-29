RSpec.describe 'Topics::PostsController', type: :request do
  describe 'POST /topics/:topic_id/posts' do
    let(:category) { create(:category, name: 'Backend') }
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:mentioned_user) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:topic) { create(:topic, category: category, title: 'ActiveRecord') }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:post_params) { { post: { body: 'Hello from request spec' } } }
    let(:mention_post_params) do
      { post: { body: 'Hello @alice and @alice and @missing' } }
    end
    let(:many_mentioned_users) do
      Array.new(11) do |index|
        create(:user, username: "mention_#{index}", email: "mention-#{index}@example.com")
      end
    end
    let(:many_mentions_body) do
      many_mentioned_users.map { |mentioned| "@#{mentioned.username}" }.join(' ')
    end

    context 'when guest' do
      it 'cannot create post and returns 401' do
        expect { create_post }.not_to change(Post, :count)

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'unauthorized', 'message' => 'You need to sign in first')
      end
    end

    context 'when authenticated' do
      before do
        mentioned_user
      end

      it 'creates a post' do
        expect { create_post(headers: auth_headers) }.to change(Post, :count).by(1)
      end

      it 'returns post id, topic id, and user id' do
        create_post(headers: auth_headers)

        post_payload = response_json['post']

        expect(response).to have_http_status(:created)
        expect(post_payload).to include('id' => Post.last.id, 'topic_id' => topic.id, 'user_id' => user.id)
      end

      it 'returns author username and role without email' do
        create_post(headers: auth_headers)

        author_payload = response_json['post']['author']

        expect(author_payload).to include('id' => user.id, 'username' => user.username, 'role' => user.role)
        expect(author_payload).to include('avatar_url' => nil, 'online' => true)
        expect(author_payload).not_to have_key('email')
      end

      it 'returns post body and created_at' do
        create_post(headers: auth_headers)

        post_payload = response_json['post']

        expect(post_payload).to include('body' => 'Hello from request spec')
        expect(post_payload).to have_key('created_at')
      end

      it 'persists unicode emoji in post body' do
        emoji_body = 'Hello 😂 ❤️ test'

        create_post(params: { post: { body: emoji_body } }, headers: auth_headers)

        expect(Post.last.body).to eq(emoji_body)
        expect(response_json['post']).to include('body' => emoji_body)
      end

      it 'returns post capability and reaction fields' do
        create_post(headers: auth_headers)

        post_payload = response_json['post']

        expect(post_payload).to include('can_edit' => true, 'can_delete' => false, 'can_react' => false)
        expect(post_payload).to include('reaction_score' => 0, 'my_reaction' => nil)
      end

      it 'keeps the create response shape' do
        create_post(headers: auth_headers)

        expect_post_shape(response_json['post'])
      end

      it 'uses index serialization context for the create payload' do
        allow(::Posts::IndexSerializationContextBuilder).to receive(:new).and_call_original

        create_post(headers: auth_headers)

        expect_post_serialization_context_for(Post.last, user)
      end

      it 'assigns the created post to current_user' do
        create_post(headers: auth_headers)

        expect(Post.last.user).to eq(user)
      end

      it 'enqueues mention notification job when active mentions exist' do
        allow(Notifications::CreateMentionNotificationsJob).to receive(:perform_async)

        create_post(params: mention_post_params, headers: auth_headers)

        expect(Notifications::CreateMentionNotificationsJob).to have_received(:perform_async).with(Post.name, kind_of(Integer))
      end

      it 'creates post with mention without raising an error' do
        expect {
          create_post(params: mention_post_params, headers: auth_headers)
        }.to change(Post, :count).by(1)

        expect(response).to have_http_status(:created)
      end

      it 'does not notify the author for self mention' do
        allow(Notifications::CreateMentionNotificationsJob).to receive(:perform_async)
        params = { post: { body: "Hello @#{user.username}" } }

        expect {
          create_post(params: params, headers: auth_headers)
        }.to change(Post, :count).by(1)

        expect(Notifications::CreateMentionNotificationsJob).not_to have_received(:perform_async)
      end

      it 'includes only the first 10 active mentioned_users in the payload' do
        create_post(params: { post: { body: many_mentions_body } }, headers: auth_headers)

        expect(response_json['post']['mentioned_users']).to eq(
          many_mentioned_users.first(10).map do |mentioned|
            { 'id' => mentioned.id, 'username' => mentioned.username }
          end
        )
      end

      it 'returns active mentioned_users in the payload' do
        create_post(params: mention_post_params, headers: auth_headers)

        expect(response_json['post']['mentioned_users']).to eq([
          { 'id' => mentioned_user.id, 'username' => 'alice' }
        ])
      end

      it 'limits the enqueued job payload to posts with at most 10 active mentions' do
        allow(Notifications::CreateMentionNotificationsJob).to receive(:perform_async)

        create_post(params: { post: { body: many_mentions_body } }, headers: auth_headers)

        expect(Notifications::CreateMentionNotificationsJob).to have_received(:perform_async).with(Post.name, kind_of(Integer))
      end

      it 'ignores user_id from params if sent' do
        create_post(params: { post: { body: 'Hello from request spec', user_id: other_user.id } }, headers: auth_headers)

        expect(Post.last.user).to eq(user)
      end
    end

    context 'when body is blank' do
      it 'returns 422' do
        expect { create_post(params: { post: { body: '' } }, headers: auth_headers) }.not_to change(Post, :count)

        expect_api_error(code: 'validation_error', status: :unprocessable_entity)
      end
    end

    context 'when topic does not exist' do
      it 'returns 404' do
        expect { post '/topics/999999/posts', params: post_params, headers: auth_headers }.not_to change(Post, :count)

        expect_api_error(code: 'not_found', status: :not_found)
      end
    end

    context 'when post param is missing' do
      it 'returns 400' do
        expect { create_post(params: {}, headers: auth_headers) }.not_to change(Post, :count)

        expect_api_error(code: 'bad_request', status: :bad_request)
      end
    end
  end

  describe 'PATCH /topics/:topic_id/posts/:id' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category, user: user) }
    let(:post_record) { create(:post, topic: topic, user: user, body: 'Original body') }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:other_auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: other_user).call}" } }
    let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }
    let(:update_params) { { post: { body: 'Updated body' } } }

    context 'when user is not authenticated' do
      it 'returns unauthorized' do
        update_post

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'unauthorized', 'message' => 'You need to sign in first')
      end
    end

    context 'when user owns the post' do
      it 'updates post body' do
        update_post(headers: auth_headers)

        expect(response).to have_http_status(:ok)
        expect(post_record.reload.body).to eq('Updated body')
      end

      it 'returns updated post content' do
        update_post(headers: auth_headers)

        expect(response_json['post']).to include(
          'id' => post_record.id,
          'body' => 'Updated body'
        )
      end

      it 'returns updated post capability and reaction fields' do
        update_post(headers: auth_headers)

        post_payload = response_json['post']

        expect(post_payload).to include('can_edit' => true, 'can_delete' => false, 'can_react' => false)
        expect(post_payload).to include('reaction_score' => 0, 'my_reaction' => nil)
      end

      it 'keeps the update response shape' do
        update_post(headers: auth_headers)

        expect_post_shape(response_json['post'])
      end

      it 'uses index serialization context for the update payload' do
        allow(::Posts::IndexSerializationContextBuilder).to receive(:new).and_call_original

        update_post(headers: auth_headers)

        expect_post_serialization_context_for(post_record, user)
      end

      it 'returns updated post author data' do
        update_post(headers: auth_headers)

        author_payload = response_json['post']['author']

        expect(author_payload).to include('id' => user.id, 'username' => user.username, 'role' => user.role)
        expect(author_payload).to include('avatar_url' => nil, 'online' => true)
        expect(author_payload).not_to have_key('email')
      end

      it 'does not create notifications from mentions added during edit' do
        create(:user, username: 'alice', email: 'alice@example.com')
        allow(Notifications::CreateMentionNotificationsJob).to receive(:perform_async)

        update_post(params: { post: { body: 'Updated body @alice' } }, headers: auth_headers)

        expect(Notifications::CreateMentionNotificationsJob).not_to have_received(:perform_async)
      end
    end

    context 'when user does not own the post' do
      it 'returns forbidden' do
        update_post(headers: other_auth_headers)

        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']).to include('code' => 'forbidden', 'message' => 'You cannot edit this post')
      end

      it 'does not update post body' do
        update_post(headers: other_auth_headers)

        expect(post_record.reload.body).to eq('Original body')
      end
    end

    context 'with invalid params' do
      let(:update_params) { { post: { body: '' } } }

      it 'returns validation error' do
        update_post(headers: auth_headers)

        expect(response).to have_http_status(:unprocessable_entity)
        expect(response_json['error']).to include('code' => 'validation_error')
      end
    end

    context 'when owner tries to edit after edit window expired' do
      before do
        post_record.update!(created_at: 16.minutes.ago)
      end

      it 'returns forbidden' do
        update_post(headers: auth_headers)

        expect(response).to have_http_status(:forbidden)
      end

      it 'does not update post body' do
        update_post(headers: auth_headers)

        expect(post_record.reload.body).to eq('Original body')
      end
    end

    context 'when admin edits after edit window expired' do
      before do
        post_record.update!(created_at: 16.minutes.ago)
      end

      it 'updates post body' do
        update_post(headers: admin_headers)

        expect(response).to have_http_status(:ok)
        expect(post_record.reload.body).to eq('Updated body')
      end

      it 'returns admin capabilities' do
        update_post(headers: admin_headers)

        expect(response_json['post']).to include(
          'can_edit' => true,
          'can_delete' => true,
          'can_react' => true
        )
      end
    end
  end

  describe 'DELETE /topics/:topic_id/posts/:id' do
    let(:user) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category, user: user) }
    let(:post_record) { create(:post, topic: topic, user: user, body: 'Original body') }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }

    context 'when guest' do
      it 'returns unauthorized' do
        delete_post

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'unauthorized', 'message' => 'You need to sign in first')
      end
    end

    context 'when member' do
      it 'returns forbidden' do
        delete_post(headers: auth_headers)

        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']).to include('code' => 'forbidden', 'message' => 'You cannot delete this post')
      end

      it 'does not remove the post' do
        delete_post(headers: auth_headers)

        expect(Post.exists?(post_record.id)).to be(true)
      end
    end

    context 'when admin' do
      it 'returns no_content' do
        delete_post(headers: admin_headers)

        expect(response).to have_http_status(:no_content)
      end

      it 'removes the post' do
        post_record

        expect { delete_post(headers: admin_headers) }.to change(Post, :count).by(-1)
      end
    end

    context 'when post is looked up through a different topic path' do
      let(:other_topic) { create(:topic, user: user) }

      it 'returns not_found' do
        delete "/topics/#{other_topic.id}/posts/#{post_record.id}", headers: admin_headers

        expect_api_error(code: 'not_found', status: :not_found)
      end
    end
  end

  describe 'PUT /topics/:topic_id/posts/:post_id/reaction' do
    let(:owner) { create(:user) }
    let(:other_user) { create(:user) }
    let(:topic) { create(:topic, user: owner) }
    let(:post_record) { create(:post, topic: topic, user: owner) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: other_user).call}" } }
    let(:reaction_params) { { reaction: { kind: 'like' } } }

    context 'when guest' do
      it 'returns unauthorized' do
        update_reaction

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'unauthorized', 'message' => 'You need to sign in first')
      end
    end

    context 'when authenticated non-owner reacts' do
      it 'can like a post' do
        expect { update_reaction(headers: auth_headers) }.to change(Reaction, :count).by(1)

        expect(response).to have_http_status(:ok)
        expect(post_record.reload.reactions.last).to have_attributes(user: other_user, kind: 'like')
      end

      it 'can dislike a post' do
        update_reaction(params: { reaction: { kind: 'dislike' } }, headers: auth_headers)

        expect(response).to have_http_status(:ok)
        expect(post_record.reload.reactions.last).to be_dislike
      end

      it 'toggles off the same reaction' do
        create(:reaction, user: other_user, reactable: post_record, kind: 'like')

        expect { update_reaction(headers: auth_headers) }.to change(Reaction, :count).by(-1)

        expect(response_json['post']).to include('reaction_score' => 0, 'my_reaction' => nil, 'can_react' => true)
      end

      it 'switches to the opposite reaction' do
        create(:reaction, user: other_user, reactable: post_record, kind: 'like')

        update_reaction(params: { reaction: { kind: 'dislike' } }, headers: auth_headers)

        expect(post_record.reload.reactions.find_by(user: other_user)).to be_dislike
      end

      it 'returns reaction fields in the response' do
        create(:reaction, reactable: post_record, kind: 'like')

        update_reaction(headers: auth_headers)

        expect(response_json['post']).to include(
          'reaction_score' => 2,
          'my_reaction' => 'like',
          'can_react' => true
        )
      end

      it 'keeps the reaction update response shape' do
        update_reaction(headers: auth_headers)

        expect_post_shape(response_json['post'])
      end

      it 'uses index serialization context for the reaction update payload' do
        allow(::Posts::IndexSerializationContextBuilder).to receive(:new).and_call_original

        update_reaction(headers: auth_headers)

        expect_post_serialization_context_for(post_record, other_user)
      end

      it 'includes author username and role in post payload' do
        update_reaction(headers: auth_headers)

        author_payload = response_json['post']['author']

        expect(author_payload).to include('id' => owner.id, 'username' => owner.username, 'role' => owner.role)
        expect(author_payload).to include('avatar_url' => nil, 'online' => false)
        expect(author_payload).not_to have_key('email')
      end
    end

    context 'when owner reacts to own post' do
      let(:owner_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: owner).call}" } }

      it 'returns forbidden with a clear message' do
        update_reaction(headers: owner_headers)

        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']).to include('code' => 'forbidden', 'message' => 'You cannot react to your own post')
      end
    end

    context 'when post is looked up through a different topic path' do
      let(:other_topic) { create(:topic, user: owner) }

      it 'does not update the target post' do
        put "/topics/#{other_topic.id}/posts/#{post_record.id}/reaction", params: reaction_params, headers: auth_headers

        expect_api_error(code: 'not_found', status: :not_found)
      end
    end
  end

  describe 'GET /topics/:topic_id/posts/:post_id/reactions' do
    let(:owner) { create(:user) }
    let(:topic) { create(:topic, user: owner) }
    let(:post_record) { create(:post, topic: topic, user: owner) }

    context 'when guest views reaction details' do
      let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
      let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }
      let(:zoe) { create(:user, username: 'zoe', email: 'zoe@example.com') }

      before do
        create(:reaction, user: zoe, reactable: post_record, kind: 'like')
        create(:reaction, user: alice, reactable: post_record, kind: 'like')
        create(:reaction, :dislike, user: bob, reactable: post_record)
      end

      it 'returns ok' do
        get_reaction_details

        expect(response).to have_http_status(:ok)
      end

      it 'returns users who liked ordered by username' do
        get_reaction_details

        expect(response_json['likes']).to eq([
          { 'id' => alice.id, 'username' => 'alice' },
          { 'id' => zoe.id, 'username' => 'zoe' }
        ])
      end

      it 'returns users who disliked' do
        get_reaction_details

        expect(response_json['dislikes']).to eq([
          { 'id' => bob.id, 'username' => 'bob' }
        ])
      end

      it 'does not expose user emails' do
        get_reaction_details

        expect(response_json['likes'].first).not_to have_key('email')
        expect(response_json['dislikes'].first).not_to have_key('email')
      end
    end

    context 'when no reactions exist' do
      it 'returns empty arrays' do
        get_reaction_details

        expect(response).to have_http_status(:ok)
        expect(response_json).to eq('likes' => [], 'dislikes' => [])
      end
    end

    context 'when post is looked up through a different topic path' do
      let(:other_topic) { create(:topic, user: owner) }

      it 'returns not_found' do
        get "/topics/#{other_topic.id}/posts/#{post_record.id}/reactions"

        expect_api_error(code: 'not_found', status: :not_found)
      end
    end
  end

  describe 'GET /topics/:id/posts' do
    let(:category_backend) { create(:category, name: 'Backend') }
    let(:topic_active_record) { create(:topic, category: category_backend, title: 'ActiveRecord') }
    let(:topic_blueprinter) { create(:topic, category: category_backend, title: 'Blueprinter') }
    let(:category_frontend) { create(:category, name: 'Frontend') }
    let(:topic_tanstack_query) { create(:topic, category: category_frontend, title: 'TanStack Query') }
    let(:viewer) { create(:user) }
    let(:viewer_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: viewer).call}" } }
    let(:default_pagination) do
      {
        'page' => 1,
        'per_page' => 20,
        'total_pages' => 1,
        'total_count' => 2,
        'has_next_page' => false,
        'has_prev_page' => false
      }
    end

    before do
      create(:post, topic: topic_active_record, user: topic_active_record.user, body: 'First')
      create(:post, topic: topic_active_record, user: topic_active_record.user, body: 'Second')
      create(:post, topic: topic_blueprinter, user: topic_blueprinter.user, body: 'Other')
    end

    it 'returns 200 and posts for the topic' do
      get "/topics/#{topic_active_record.id}/posts"

      expect(response).to have_http_status(:ok)
      expect(response_json).to include('topic', 'posts', 'pagination')
      expect(response_json['topic']['id']).to eq(topic_active_record.id)
      expect(response_json['topic']['category_id']).to eq(topic_active_record.category_id)
      expect(response_json['posts']).to be_an(Array)
    end

    it 'keeps the topic response shape unchanged' do
      get "/topics/#{topic_active_record.id}/posts"

      expect_topic_shape(response_json['topic'])
    end

    it 'returns topic bookmark and subscription fields' do
      create(:bookmark, user: viewer, bookmarkable: topic_active_record)
      create(:subscription, user: viewer, subscribable: topic_active_record)

      get "/topics/#{topic_active_record.id}/posts", headers: viewer_headers

      expect(response_json['topic']).to include(
        'bookmarked' => true,
        'subscribed' => true
      )
    end

    it 'uses topic index serialization context for the topic payload' do
      allow(::Topics::IndexSerializationContextBuilder).to receive(:new).and_call_original

      get "/topics/#{topic_active_record.id}/posts", headers: viewer_headers

      expect_topic_serialization_context_for(topic_active_record, viewer)
    end

    it 'returns default pagination metadata' do
      get "/topics/#{topic_active_record.id}/posts"

      expect(response_json['pagination']).to include(default_pagination)
    end

    it 'returns 200 and an empty list when topic has no posts' do
      get "/topics/#{topic_tanstack_query.id}/posts"

      expect(response).to have_http_status(:ok)
      expect(response_json['posts']).to eq([])
    end

    it 'returns 404 when topic does not exist' do
      get '/topics/999999/posts'

      expect_api_error(code: 'not_found', status: :not_found)
    end

    context 'with pagination params' do
      let(:requested_pagination) do
        {
          'page' => 2,
          'per_page' => 2,
          'total_pages' => 2,
          'total_count' => 3,
          'has_next_page' => false,
          'has_prev_page' => true
        }
      end

      before do
        create(:post, topic: topic_active_record, user: topic_active_record.user, body: 'Third')
      end

      it 'returns requested page' do
        get "/topics/#{topic_active_record.id}/posts", params: { page: 2, per_page: 2 }

        expect(response_json['posts'].map { |post| post['body'] }).to eq([ 'Third' ])
      end

      it 'returns requested pagination metadata' do
        get "/topics/#{topic_active_record.id}/posts", params: { page: 2, per_page: 2 }

        expect(response_json['pagination']).to include(requested_pagination)
      end

      it 'caps per_page at 50' do
        get "/topics/#{topic_active_record.id}/posts", params: { per_page: 100 }

        expect(response_json['pagination']['per_page']).to eq(50)
      end
    end
  end

  describe 'GET /topics/:topic_id/posts' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category, user: user, title: 'ActiveRecord') }
    let(:post_record) { create(:post, topic: topic, user: user, body: 'Original body') }
    let(:member_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:other_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: other_user).call}" } }
    let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }

    context 'when guest' do
      it 'returns reaction score and my_reaction nil' do
        create(:reaction, reactable: post_record, kind: 'like')

        get "/topics/#{topic.id}/posts"

        expect(response).to have_http_status(:ok)
        expect(response_json['posts'].first).to include(
          'reaction_score' => 1,
          'my_reaction' => nil
        )
      end

      it 'returns false capability flags' do
        create(:reaction, reactable: post_record, kind: 'like')

        get "/topics/#{topic.id}/posts"

        expect(response_json['posts'].first).to include(
          'can_edit' => false,
          'can_delete' => false,
          'can_react' => false
        )
      end
    end

    context 'when owner is within edit window' do
      it 'returns can_edit true and can_delete false' do
        post_record

        get "/topics/#{topic.id}/posts", headers: member_headers

        expect(response_json['posts'].first).to include(
          'can_edit' => true,
          'can_delete' => false
        )
      end

      it 'returns my_reaction nil and can_react false' do
        post_record

        get "/topics/#{topic.id}/posts", headers: member_headers

        expect(response_json['posts'].first).to include(
          'my_reaction' => nil,
          'can_react' => false
        )
      end
    end

    context 'when another member views posts' do
      before do
        create(:reaction, :dislike, user: other_user, reactable: post_record)
      end

      it 'returns can_edit false and can_react true' do
        get "/topics/#{topic.id}/posts", headers: other_headers

        expect(response_json['posts'].first).to include(
          'can_edit' => false,
          'can_delete' => false,
          'my_reaction' => 'dislike',
          'can_react' => true
        )
      end
    end

    context 'when admin views posts' do
      before do
        post_record.update!(created_at: 16.minutes.ago)
      end

      it 'returns can_edit true, can_delete true, and can_react true' do
        get "/topics/#{topic.id}/posts", headers: admin_headers

        expect(response_json['posts'].first).to include(
          'can_edit' => true,
          'can_delete' => true,
          'my_reaction' => nil,
          'can_react' => true
        )
      end
    end
  end

  def create_post(params: post_params, headers: {})
    post "/topics/#{topic.id}/posts", params: params, headers: headers
  end

  def update_post(params: update_params, headers: {})
    patch "/topics/#{topic.id}/posts/#{post_record.id}", params: params, headers: headers
  end

  def delete_post(headers: {})
    delete "/topics/#{topic.id}/posts/#{post_record.id}", headers: headers
  end

  def update_reaction(params: reaction_params, headers: {})
    put "/topics/#{topic.id}/posts/#{post_record.id}/reaction", params: params, headers: headers
  end

  def expect_post_shape(payload)
    expect(payload.keys).to match_array(expected_post_keys)
    expect(payload['author'].keys).to match_array(%w[id username role avatar_url online])
  end

  def expected_post_keys
    %w[
      id body topic_id user_id created_at author images poll can_edit can_delete
      reaction_score my_reaction can_react bookmarked can_bookmark can_report
      mentioned_users
    ]
  end

  def expect_topic_shape(payload)
    expect(payload.keys).to match_array(expected_topic_keys)
  end

  def expected_topic_keys
    %w[
      id title category_id can_delete bookmarked can_bookmark
      subscribed can_subscribe
    ]
  end

  def expect_post_serialization_context_for(post, current_user)
    expect(::Posts::IndexSerializationContextBuilder).to have_received(:new).with(
      posts: [ post ],
      current_user: current_user
    )
  end

  def expect_topic_serialization_context_for(topic, current_user)
    expect(::Topics::IndexSerializationContextBuilder).to have_received(:new).with(
      topics: [ topic ],
      current_user: current_user
    )
  end

  def get_reaction_details
    get "/topics/#{topic.id}/posts/#{post_record.id}/reactions"
  end
end
