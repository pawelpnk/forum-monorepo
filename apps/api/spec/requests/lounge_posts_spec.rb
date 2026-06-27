RSpec.describe 'Lounge posts', type: :request do
  describe 'GET /lounge_posts' do
    let(:owner) { create(:user) }
    let(:viewer) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:older_post) { create(:lounge_post, user: owner, body: 'Older lounge post', created_at: 1.hour.ago) }
    let(:newer_post) { create(:lounge_post, user: viewer, body: 'Newer lounge post', created_at: 5.minutes.ago) }
    let(:reply) { create(:lounge_reply, lounge_post: newer_post, user: owner, body: 'A reply') }
    let(:mentioned_user) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:viewer_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: viewer).call}" } }
    let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }

    it 'renders serialized lounge posts using index payload builder result' do
      stub_lounge_posts_index_payload_builder([ newer_post ])

      get '/lounge_posts', params: { limit: 2 }

      expect_lounge_posts_index_payload_builder_with('2')
      expect_lounge_post_blueprint_with([ newer_post ], nil)
      expect_index_response_for(newer_post)
    end

    it 'allows guests to list lounge posts newest first' do
      older_post
      newer_post

      get '/lounge_posts'

      expect(response).to have_http_status(:ok)
      matching_ids = response_json['lounge_posts'].pluck('id') & [ newer_post.id, older_post.id ]
      expect(matching_ids).to eq([ newer_post.id, older_post.id ])
    end

    it 'returns cursor pagination metadata' do
      older_post
      newer_post

      get '/lounge_posts'

      expect(response_json['pagination']).to include('has_more' => be_in([ true, false ]))
      expect(response_json['pagination']['next_cursor']).to be_present
    end

    it 'returns lounge posts without reply payloads' do
      create(:lounge_reply, lounge_post: newer_post, user: owner, body: 'A reply hidden from list')
      older_post

      get '/lounge_posts'

      payload = response_json['lounge_posts'].find { |post| post['id'] == newer_post.id }

      expect(payload).not_to have_key('replies')
      expect(response.body).not_to include('A reply hidden from list')
    end

    it 'includes replies_count for each lounge post' do
      create(:lounge_reply, lounge_post: newer_post, user: owner)
      create(:lounge_reply, lounge_post: newer_post, user: viewer)
      older_post

      get '/lounge_posts'

      expect(lounge_post_payload(newer_post.id)).to include('replies_count' => 2)
      expect(lounge_post_payload(older_post.id)).to include('replies_count' => 0)
    end

    it 'returns core capability and reaction fields' do
      newer_post.update!(body: "Hello @#{mentioned_user.username} and @ghost")
      create(:reaction, user: owner, reactable: newer_post, kind: 'like')

      get '/lounge_posts', headers: viewer_headers

      payload = lounge_post_payload(newer_post.id)

      expect(payload).to include('id' => newer_post.id, 'body' => 'Hello @alice and @ghost', 'reaction_score' => 1, 'my_reaction' => nil, 'replies_count' => 0)
      expect(payload).to include('can_react' => false, 'can_edit' => true, 'can_delete' => false)
      expect(payload['mentioned_users']).to eq([ { 'id' => mentioned_user.id, 'username' => 'alice' } ])
    end

    it 'keeps the lounge post response shape' do # rubocop:disable RSpec/ExampleLength
      expected_keys = %w[
        id body created_at author mentioned_users reaction_score my_reaction
        can_react can_edit can_delete bookmarked can_bookmark subscribed
        can_subscribe can_report replies_count images poll
      ]
      newer_post

      get '/lounge_posts'

      payload = lounge_post_payload(newer_post.id)

      expect(payload.keys).to match_array(expected_keys)
      expect(payload['author'].keys).to match_array(%w[id username role avatar_url online])
      expect(payload).not_to have_key('replies')
    end

    it 'returns author fields' do
      reply

      get '/lounge_posts', headers: viewer_headers

      payload = lounge_post_payload(newer_post.id)

      expect(payload['author']).to include('id' => viewer.id, 'username' => viewer.username, 'role' => viewer.role)
      expect(payload['author']).to include('avatar_url' => nil, 'online' => true)
      expect(payload).not_to have_key('replies')
    end

    it 'returns admin capability flags' do
      newer_post.update!(created_at: 16.minutes.ago)

      get '/lounge_posts', headers: admin_headers

      expect(lounge_post_payload(newer_post.id)).to include('can_edit' => true, 'can_delete' => true, 'can_react' => true)
    end

    it 'returns viewer bookmark and subscription state' do
      create(:bookmark, user: viewer, bookmarkable: older_post)
      create(:subscription, user: viewer, subscribable: newer_post)

      get '/lounge_posts', headers: viewer_headers

      expect(lounge_post_payload(older_post.id)).to include('bookmarked' => true, 'subscribed' => false)
      expect(lounge_post_payload(newer_post.id)).to include('bookmarked' => false, 'subscribed' => true)
    end

    it 'keeps index SQL query count bounded' do
      mentioned_user
      lounge_posts_with_viewer_state

      queries = capture_sql_queries { get '/lounge_posts', headers: viewer_headers }

      expect(response).to have_http_status(:ok)
      expect(queries.size).to be <= 30
    end

    it 'uses batched queries for viewer state and mentions' do
      mentioned_user
      lounge_posts_with_viewer_state

      queries = capture_sql_queries { get '/lounge_posts', headers: viewer_headers }

      expect(bookmark_queries(queries).size).to eq(1)
      expect(subscription_queries(queries).size).to eq(1)
      expect(mention_user_queries(queries).size).to eq(1)
    end

    context 'with cursor pagination' do
      let(:pagination_time) { Time.zone.local(2035, 1, 1, 12, 0, 0) }
      let(:oldest_post) { create(:lounge_post, user: owner, body: 'Oldest lounge post', created_at: pagination_time - 2.hours) }
      let(:older_post) { create(:lounge_post, user: owner, body: 'Older lounge post', created_at: pagination_time - 1.hour) }
      let(:newer_post) { create(:lounge_post, user: viewer, body: 'Newer lounge post', created_at: pagination_time) }

      before do
        oldest_post
        older_post
        newer_post
      end

      it 'respects limit and returns newest first' do
        get '/lounge_posts', params: { limit: 2 }

        expect(response_json['lounge_posts'].map { |post| post['id'] }).to eq([ newer_post.id, older_post.id ])
        expect(response_json['pagination']).to include(
          'next_cursor' => older_post.id,
          'has_more' => true
        )
      end

      it 'returns older posts before the cursor' do
        get '/lounge_posts', params: { before_id: older_post.id, limit: 1 }

        expect(response_json['lounge_posts'].map { |post| post['id'] }).to eq([ oldest_post.id ])
        expect(response_json['pagination']).to include('next_cursor' => oldest_post.id)
        expect(response_json['pagination']).to have_key('has_more')
      end

      it 'caps limit at 50' do
        create_list(:lounge_post, 55, user: owner)

        get '/lounge_posts', params: { limit: 100 }

        expect(response_json['lounge_posts'].length).to eq(50)
      end
    end
  end

  describe 'GET /lounge_posts/:id' do
    let(:owner) { create(:user) }
    let(:viewer) { create(:user) }
    let(:mentioned_user) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:lounge_post) { create(:lounge_post, user: owner, body: "Single lounge post for @#{mentioned_user.username}") }
    let(:viewer_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: viewer).call}" } }

    it 'renders serialized lounge post from show query' do
      stub_lounge_post_show_query(lounge_post)

      get "/lounge_posts/#{lounge_post.id}"

      expect(LoungePosts::ShowQuery).to have_received(:new).with(id: lounge_post.id.to_s)
      expect_lounge_post_blueprint_with(lounge_post, nil)
      expect(response_json).to eq('lounge_post' => { 'id' => lounge_post.id })
    end

    it 'allows guests to view one lounge post without reply payloads' do # rubocop:disable RSpec/ExampleLength
      create(:lounge_reply, lounge_post: lounge_post, user: viewer, body: 'Reply hidden from show payload')

      get "/lounge_posts/#{lounge_post.id}"

      expect(response).to have_http_status(:ok)
      expect(response_json['lounge_post']).to include(
        'id' => lounge_post.id,
        'body' => 'Single lounge post for @alice',
        'replies_count' => 1
      )
      expect(response_json['lounge_post']['author']).to include(
        'id' => owner.id,
        'username' => owner.username
      )
      expect(response_json['lounge_post']).not_to have_key('replies')
      expect(response.body).not_to include('Reply hidden from show payload')
    end

    it 'returns viewer reaction bookmark subscription and permission state' do # rubocop:disable RSpec/ExampleLength
      create(:reaction, user: viewer, reactable: lounge_post, kind: 'like')
      create(:bookmark, user: viewer, bookmarkable: lounge_post)
      create(:subscription, user: viewer, subscribable: lounge_post)

      get "/lounge_posts/#{lounge_post.id}", headers: viewer_headers

      expect(response_json['lounge_post']).to include(
        'reaction_score' => 1,
        'my_reaction' => 'like',
        'bookmarked' => true,
        'subscribed' => true,
        'can_bookmark' => true,
        'can_subscribe' => true,
        'can_report' => true
      )
    end

    it 'returns mentioned users' do
      get "/lounge_posts/#{lounge_post.id}", headers: viewer_headers

      expect(response_json['lounge_post']['mentioned_users']).to eq([
        { 'id' => mentioned_user.id, 'username' => 'alice' }
      ])
    end

    it 'keeps the show response shape' do
      get "/lounge_posts/#{lounge_post.id}", headers: viewer_headers

      expect_lounge_post_shape(response_json['lounge_post'])
    end

    it 'uses index serialization context for the show payload' do
      allow(LoungePosts::IndexSerializationContextBuilder).to receive(:new).and_call_original

      get "/lounge_posts/#{lounge_post.id}", headers: viewer_headers

      expect_index_serialization_context_for(lounge_post, viewer)
    end
  end

  describe 'POST /lounge_posts' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:post_params) { { lounge_post: { body: 'Hello from the lounge' } } }

    it 'renders serialized lounge post from create service with created status' do
      lounge_post = create(:lounge_post, user: user)
      stub_lounge_post_create_service(lounge_post)

      create_lounge_post(headers: auth_headers)

      expect_lounge_post_create_service_with(user)
      expect_lounge_post_blueprint_with(lounge_post, user)
      expect(response).to have_http_status(:created)
      expect(response_json).to eq('lounge_post' => { 'id' => lounge_post.id })
    end

    it 'allows authenticated users to create lounge posts' do
      expect { create_lounge_post(headers: auth_headers) }.to change(LoungePost, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response_json['lounge_post']).to include('body' => 'Hello from the lounge')
      expect(response_json['lounge_post']['author']).to include('id' => user.id, 'username' => user.username)
    end

    it 'keeps the create response shape' do
      create_lounge_post(headers: auth_headers)

      expect_lounge_post_shape(response_json['lounge_post'])
    end

    it 'uses index serialization context for the create payload' do
      allow(LoungePosts::IndexSerializationContextBuilder).to receive(:new).and_call_original

      create_lounge_post(headers: auth_headers)

      expect_index_serialization_context_for(LoungePost.last, user)
    end

    it 'persists unicode emoji in lounge post body' do
      emoji_body = 'Lounge 🔥 😂'

      create_lounge_post(
        params: { lounge_post: { body: emoji_body } },
        headers: auth_headers
      )

      expect(LoungePost.last.body).to eq(emoji_body)
      expect(response_json['lounge_post']).to include('body' => emoji_body)
    end

    it 'auto-subscribes the author after creating lounge post' do
      expect { create_lounge_post(headers: auth_headers) }.to change(Subscription, :count).by(1)

      expect(Subscription.last.user).to eq(user)
      expect(Subscription.last.subscribable).to eq(LoungePost.last)
    end

    it 'fails when auto-subscribe would exceed subscription limit' do # rubocop:disable RSpec/ExampleLength
      create_list(:lounge_post, 15).each do |followed_post|
        create(:subscription, user: user, subscribable: followed_post)
      end

      expect { create_lounge_post(headers: auth_headers) }.not_to change(LoungePost, :count)
      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']['message']).to eq(
        'Subscription limit reached. Unfollow something before creating a new thread.'
      )
    end

    it 'does not accept user_id from params' do
      create_lounge_post(
        params: { lounge_post: { body: 'Hello from the lounge', user_id: other_user.id } },
        headers: auth_headers
      )

      expect(LoungePost.last.user).to eq(user)
    end

    it 'does not allow guests to create lounge posts' do
      expect { create_lounge_post }.not_to change(LoungePost, :count)

      expect(response).to have_http_status(:unauthorized)
      expect(response_json['error']).to include('code' => 'unauthorized', 'message' => 'You need to sign in first')
    end
  end

  describe 'PATCH /lounge_posts/:id' do
    let(:owner) { create(:user) }
    let(:other_user) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:lounge_post) { create(:lounge_post, user: owner, body: 'Original body') }
    let(:owner_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: owner).call}" } }
    let(:other_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: other_user).call}" } }
    let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }
    let(:update_params) { { lounge_post: { body: 'Updated body' } } }

    it 'renders serialized lounge post from update service' do
      stub_lounge_post_update_service

      update_lounge_post(headers: owner_headers)

      expect_lounge_post_update_service_with(owner, lounge_post.id)
      expect_lounge_post_blueprint_with(lounge_post, owner)
      expect(response_json).to eq('lounge_post' => { 'id' => lounge_post.id, 'body' => 'Updated body' })
    end

    it 'allows the owner to edit within 15 minutes' do
      update_lounge_post(headers: owner_headers)

      expect(response).to have_http_status(:ok)
      expect(lounge_post.reload.body).to eq('Updated body')
    end

    it 'keeps the update response shape' do
      update_lounge_post(headers: owner_headers)

      expect_lounge_post_shape(response_json['lounge_post'])
    end

    it 'uses index serialization context for the update payload' do
      allow(LoungePosts::IndexSerializationContextBuilder).to receive(:new).and_call_original

      update_lounge_post(headers: owner_headers)

      expect_index_serialization_context_for(lounge_post, owner)
    end

    it 'does not allow the owner to edit after 15 minutes' do
      lounge_post.update!(created_at: 16.minutes.ago)

      update_lounge_post(headers: owner_headers)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('message' => 'You cannot edit this lounge post')
      expect(lounge_post.reload.body).to eq('Original body')
    end

    it 'allows admin to edit anytime' do
      lounge_post.update!(created_at: 16.minutes.ago)

      update_lounge_post(headers: admin_headers)

      expect(response).to have_http_status(:ok)
      expect(lounge_post.reload.body).to eq('Updated body')
    end

    it 'does not allow non-owner to edit' do
      update_lounge_post(headers: other_headers)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('message' => 'You cannot edit this lounge post')
      expect(lounge_post.reload.body).to eq('Original body')
    end
  end

  describe 'DELETE /lounge_posts/:id' do
    let(:owner) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:lounge_post) { create(:lounge_post, user: owner) }
    let(:owner_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: owner).call}" } }
    let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }

    it 'calls destroy service and renders no content' do
      stub_lounge_post_destroy_service

      delete_lounge_post(headers: admin_headers)

      expect(LoungePosts::DestroyService).to have_received(:new).with(current_user: admin, id: lounge_post.id.to_s)
      expect(response).to have_http_status(:no_content)
    end

    it 'allows admin to delete' do
      lounge_post

      expect { delete_lounge_post(headers: admin_headers) }.to change(LoungePost, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end

    it 'does not allow member to delete' do
      delete_lounge_post(headers: owner_headers)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('message' => 'You cannot delete this lounge post')
      expect(LoungePost.exists?(lounge_post.id)).to be(true)
    end

    it 'does not allow guest to delete' do
      delete_lounge_post

      expect(response).to have_http_status(:unauthorized)
      expect(LoungePost.exists?(lounge_post.id)).to be(true)
    end
  end

  describe 'PUT /lounge_posts/:id/reaction' do
    let(:owner) { create(:user) }
    let(:reacting_user) { create(:user) }
    let(:lounge_post) { create(:lounge_post, user: owner) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: reacting_user).call}" } }
    let(:owner_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: owner).call}" } }
    let(:reaction_params) { { reaction: { kind: 'like' } } }

    it 'toggles same reaction off' do
      create(:reaction, user: reacting_user, reactable: lounge_post, kind: 'like')

      expect { update_lounge_post_reaction(headers: auth_headers) }.to change(Reaction, :count).by(-1)

      expect(response).to have_http_status(:ok)
      expect(response_json['lounge_post']).to include('reaction_score' => 0, 'my_reaction' => nil, 'can_react' => true)
    end

    it 'switches opposite reaction' do
      reaction = create(:reaction, user: reacting_user, reactable: lounge_post, kind: 'like')

      update_lounge_post_reaction(params: { reaction: { kind: 'dislike' } }, headers: auth_headers)

      expect(response).to have_http_status(:ok)
      expect(reaction.reload).to be_dislike
      expect(response_json['lounge_post']).to include('reaction_score' => -1, 'my_reaction' => 'dislike')
    end

    it 'does not allow owner to react to own post' do
      update_lounge_post_reaction(headers: owner_headers)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('message' => 'You cannot react to your own content')
    end
  end

  describe 'GET /lounge_posts/:id/reactions' do
    let(:owner) { create(:user) }
    let(:lounge_post) { create(:lounge_post, user: owner) }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }
    let(:zoe) { create(:user, username: 'zoe', email: 'zoe@example.com') }

    it 'allows guests to view lounge post reaction details' do
      get_lounge_post_reaction_details

      expect(response).to have_http_status(:ok)
    end

    it 'returns users who liked ordered by username' do
      create(:reaction, user: zoe, reactable: lounge_post, kind: 'like')
      create(:reaction, user: alice, reactable: lounge_post, kind: 'like')

      get_lounge_post_reaction_details

      expect(response_json['likes']).to eq([
        { 'id' => alice.id, 'username' => 'alice' },
        { 'id' => zoe.id, 'username' => 'zoe' }
      ])
    end

    it 'returns users who disliked' do
      create(:reaction, :dislike, user: bob, reactable: lounge_post)

      get_lounge_post_reaction_details

      expect(response_json['dislikes']).to eq([
        { 'id' => bob.id, 'username' => 'bob' }
      ])
    end

    it 'does not expose user emails' do
      create(:reaction, user: alice, reactable: lounge_post, kind: 'like')
      create(:reaction, :dislike, user: bob, reactable: lounge_post)

      get_lounge_post_reaction_details

      expect(response_json['likes'].first).not_to have_key('email')
      expect(response_json['dislikes'].first).not_to have_key('email')
    end

    it 'returns empty arrays when no reactions exist' do
      get_lounge_post_reaction_details

      expect(response_json).to eq('likes' => [], 'dislikes' => [])
    end
  end

  describe 'GET /lounge_posts/:lounge_post_id/replies' do
    let(:post_author) { create(:user) }
    let(:reply_author) { create(:user) }
    let(:viewer) { create(:user) }
    let(:mentioned_user) { create(:user, username: 'mentioned_lounge_reply', email: 'mentioned-lounge-reply@example.com') }
    let(:lounge_post) { create(:lounge_post, user: post_author) }
    let(:other_post) { create(:lounge_post, user: post_author) }
    let(:viewer_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: viewer).call}" } }

    it 'allows guests to list replies' do
      create(:lounge_reply, lounge_post: lounge_post, user: reply_author)

      get_lounge_replies

      expect(response).to have_http_status(:ok)
      expect(response_json['replies'].size).to eq(1)
    end

    it 'returns replies for the selected lounge post only' do
      selected_reply = create(:lounge_reply, lounge_post: lounge_post, user: reply_author, body: 'Selected reply')
      create(:lounge_reply, lounge_post: other_post, user: reply_author, body: 'Other reply')

      get_lounge_replies

      expect(response_json['replies'].pluck('id')).to eq([ selected_reply.id ])
      expect(response.body).not_to include('Other reply')
    end

    it 'returns replies oldest first' do
      second_reply = create(:lounge_reply, lounge_post: lounge_post, user: reply_author, created_at: 5.minutes.ago)
      first_reply = create(:lounge_reply, lounge_post: lounge_post, user: viewer, created_at: 10.minutes.ago)

      get_lounge_replies

      expect(response_json['replies'].pluck('id')).to eq([ first_reply.id, second_reply.id ])
    end

    it 'includes author mentioned users and reaction capability fields' do # rubocop:disable RSpec/ExampleLength
      lounge_reply = create(:lounge_reply, lounge_post: lounge_post, user: reply_author, body: "Hi @#{mentioned_user.username}")
      create(:reaction, user: viewer, reactable: lounge_reply, kind: 'like')
      create(:bookmark, user: viewer, bookmarkable: lounge_reply)

      get_lounge_replies(headers: viewer_headers)

      payload = response_json['replies'].first

      expect(payload['author']).to eq(
        'id' => reply_author.id,
        'username' => reply_author.username,
        'role' => reply_author.role,
        'avatar_url' => nil,
        'online' => false
      )
      expect(payload['mentioned_users']).to eq([ { 'id' => mentioned_user.id, 'username' => mentioned_user.username } ])
      expect(payload).to include('reaction_score' => 1, 'my_reaction' => 'like', 'can_react' => true, 'can_edit' => false, 'can_delete' => false)
      expect(payload).to include('bookmarked' => true, 'can_bookmark' => true)
    end

    it 'keeps the replies index response shape' do
      create(:lounge_reply, lounge_post: lounge_post, user: reply_author)

      get_lounge_replies(headers: viewer_headers)

      expect_lounge_reply_shape(response_json['replies'].first)
    end

    it 'uses reply serialization context for the index payload' do
      lounge_reply = create(:lounge_reply, lounge_post: lounge_post, user: reply_author)
      allow(LoungePosts::RepliesSerializationContextBuilder).to receive(:new).and_call_original

      get_lounge_replies(headers: viewer_headers)

      expect_replies_serialization_context_for([ lounge_reply ], viewer)
    end
  end

  describe 'POST /lounge_posts/:lounge_post_id/replies' do
    let(:post_author) { create(:user) }
    let(:reply_author) { create(:user) }
    let(:lounge_post) { create(:lounge_post, user: post_author) }
    let(:reply_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: reply_author).call}" } }
    let(:reply_params) { { lounge_reply: { body: 'Reply from request spec' } } }

    it 'allows authenticated users to create replies' do
      expect { create_lounge_reply(headers: reply_headers) }.to change(LoungeReply, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response_json['lounge_reply']).to include('body' => 'Reply from request spec', 'lounge_post_id' => lounge_post.id)
      expect(response_json['lounge_reply']['author']).to include('id' => reply_author.id, 'username' => reply_author.username)
    end

    it 'keeps the create response shape' do
      create_lounge_reply(headers: reply_headers)

      expect_lounge_reply_shape(response_json['lounge_reply'])
    end

    it 'uses reply serialization context for the create payload' do
      allow(LoungePosts::RepliesSerializationContextBuilder).to receive(:new).and_call_original

      create_lounge_reply(headers: reply_headers)

      expect_replies_serialization_context_for([ LoungeReply.last ], reply_author)
    end

    it 'persists unicode emoji in lounge reply body' do
      emoji_body = 'Reply ❤️ test'

      create_lounge_reply(
        params: { lounge_reply: { body: emoji_body } },
        headers: reply_headers
      )

      expect(LoungeReply.last.body).to eq(emoji_body)
      expect(response_json['lounge_reply']).to include('body' => emoji_body)
    end

    it 'does not allow guests to create replies' do
      expect { create_lounge_reply }.not_to change(LoungeReply, :count)

      expect(response).to have_http_status(:unauthorized)
    end

    it 'shows the reply in the lounge post replies endpoint' do
      create_lounge_reply(headers: reply_headers)

      get_lounge_replies

      expect(response_json['replies'].first).to include('body' => 'Reply from request spec')
    end

    it 'increments replies_count in the lounge post list' do
      create_lounge_reply(headers: reply_headers)

      get '/lounge_posts'

      expect(lounge_post_payload(lounge_post.id)).to include('replies_count' => 1)
    end
  end

  describe 'PATCH /lounge_posts/:lounge_post_id/replies/:id' do
    let(:owner) { create(:user) }
    let(:other_user) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:lounge_post) { create(:lounge_post, user: other_user) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: owner, body: 'Original reply') }
    let(:owner_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: owner).call}" } }
    let(:other_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: other_user).call}" } }
    let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }
    let(:reply_update_params) { { lounge_reply: { body: 'Updated reply' } } }

    it 'allows owner to edit within 15 minutes' do
      update_lounge_reply(headers: owner_headers)

      expect(response).to have_http_status(:ok)
      expect(lounge_reply.reload.body).to eq('Updated reply')
    end

    it 'keeps the update response shape' do
      update_lounge_reply(headers: owner_headers)

      expect_lounge_reply_shape(response_json['lounge_reply'])
    end

    it 'uses reply serialization context for the update payload' do
      allow(LoungePosts::RepliesSerializationContextBuilder).to receive(:new).and_call_original

      update_lounge_reply(headers: owner_headers)

      expect_replies_serialization_context_for([ lounge_reply ], owner)
    end

    it 'does not allow owner to edit after 15 minutes' do
      lounge_reply.update!(created_at: 16.minutes.ago)

      update_lounge_reply(headers: owner_headers)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('message' => 'You cannot edit this lounge reply')
      expect(lounge_reply.reload.body).to eq('Original reply')
    end

    it 'allows admin to edit anytime' do
      lounge_reply.update!(created_at: 16.minutes.ago)

      update_lounge_reply(headers: admin_headers)

      expect(response).to have_http_status(:ok)
      expect(lounge_reply.reload.body).to eq('Updated reply')
    end

    it 'does not allow non-owner to edit' do
      update_lounge_reply(headers: other_headers)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('message' => 'You cannot edit this lounge reply')
      expect(lounge_reply.reload.body).to eq('Original reply')
    end
  end

  describe 'DELETE /lounge_posts/:lounge_post_id/replies/:id' do
    let(:owner) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:lounge_post) { create(:lounge_post, user: owner) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: owner) }
    let(:owner_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: owner).call}" } }
    let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }

    it 'allows admin to delete' do
      lounge_reply

      expect { delete_lounge_reply(headers: admin_headers) }.to change(LoungeReply, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end

    it 'decrements replies_count in the lounge post list' do
      lounge_reply

      delete_lounge_reply(headers: admin_headers)
      get '/lounge_posts'

      expect(lounge_post_payload(lounge_post.id)).to include('replies_count' => 0)
    end

    it 'does not allow member to delete' do
      delete_lounge_reply(headers: owner_headers)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('message' => 'You cannot delete this lounge reply')
      expect(LoungeReply.exists?(lounge_reply.id)).to be(true)
    end
  end

  describe 'PUT /lounge_posts/:lounge_post_id/replies/:id/reaction' do
    let(:owner) { create(:user) }
    let(:reacting_user) { create(:user) }
    let(:lounge_post) { create(:lounge_post, user: owner) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: owner) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: reacting_user).call}" } }
    let(:owner_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: owner).call}" } }
    let(:reply_reaction_params) { { reaction: { kind: 'like' } } }

    it 'toggles same reaction off' do
      create(:reaction, user: reacting_user, reactable: lounge_reply, kind: 'like')

      expect { update_lounge_reply_reaction(headers: auth_headers) }.to change(Reaction, :count).by(-1)

      expect(response).to have_http_status(:ok)
      expect(response_json['lounge_reply']).to include('reaction_score' => 0, 'my_reaction' => nil, 'can_react' => true)
    end

    it 'switches opposite reaction' do
      reaction = create(:reaction, user: reacting_user, reactable: lounge_reply, kind: 'like')

      update_lounge_reply_reaction(params: { reaction: { kind: 'dislike' } }, headers: auth_headers)

      expect(response).to have_http_status(:ok)
      expect(reaction.reload).to be_dislike
      expect(response_json['lounge_reply']).to include('reaction_score' => -1, 'my_reaction' => 'dislike')
    end

    it 'does not allow owner to react to own reply' do
      update_lounge_reply_reaction(headers: owner_headers)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('message' => 'You cannot react to your own content')
    end
  end

  describe 'GET /lounge_posts/:lounge_post_id/replies/:id/reactions' do
    let(:post_author) { create(:user) }
    let(:reply_author) { create(:user) }
    let(:lounge_post) { create(:lounge_post, user: post_author) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: reply_author) }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }
    let(:zoe) { create(:user, username: 'zoe', email: 'zoe@example.com') }

    it 'allows guests to view lounge reply reaction details' do
      get_lounge_reply_reaction_details

      expect(response).to have_http_status(:ok)
    end

    it 'returns users who liked ordered by username' do
      create(:reaction, user: zoe, reactable: lounge_reply, kind: 'like')
      create(:reaction, user: alice, reactable: lounge_reply, kind: 'like')

      get_lounge_reply_reaction_details

      expect(response_json['likes']).to eq([
        { 'id' => alice.id, 'username' => 'alice' },
        { 'id' => zoe.id, 'username' => 'zoe' }
      ])
    end

    it 'returns users who disliked' do
      create(:reaction, :dislike, user: bob, reactable: lounge_reply)

      get_lounge_reply_reaction_details

      expect(response_json['dislikes']).to eq([
        { 'id' => bob.id, 'username' => 'bob' }
      ])
    end

    it 'does not expose user emails' do
      create(:reaction, user: alice, reactable: lounge_reply, kind: 'like')
      create(:reaction, :dislike, user: bob, reactable: lounge_reply)

      get_lounge_reply_reaction_details

      expect(response_json['likes'].first).not_to have_key('email')
      expect(response_json['dislikes'].first).not_to have_key('email')
    end

    it 'returns empty arrays when no reactions exist' do
      get_lounge_reply_reaction_details

      expect(response_json).to eq('likes' => [], 'dislikes' => [])
    end

    it 'returns not_found for wrong lounge post path' do
      other_post = create(:lounge_post, user: post_author)

      get "/lounge_posts/#{other_post.id}/replies/#{lounge_reply.id}/reactions"

      expect_api_error(code: 'not_found', status: :not_found)
    end
  end

  describe 'mentions and notifications' do
    let(:publisher) { instance_double(Notifications::Publisher, publish_created: true) }
    let(:author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: author).call}" } }
    let(:alice_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: alice).call}" } }

    before do
      allow(Notifications::Publisher).to receive(:new).and_return(publisher)
    end

    it 'creates lounge post mention notifications' do
      [ alice, bob ]

      expect { create_lounge_post_inline(body: 'Hi @alice and @bob') }.to change(Notification, :count).by(2)

      notification = Notification.find_by!(recipient: alice)

      expect(notification).to be_mention
      expect(notification.metadata).to include('lounge_post_id' => LoungePost.last.id, 'target_type' => 'lounge_post', 'actor_username' => 'author')
      expect(notification.metadata['excerpt']).to be_present
      expect(publisher).to have_received(:publish_created).with(notification)
    end

    it 'creates lounge reply mention notifications' do
      lounge_post = create(:lounge_post, user: author)
      alice

      expect { create_lounge_reply_inline(lounge_post: lounge_post, body: 'Hi @alice', headers: auth_headers) }.to change(Notification, :count).by(1)

      notification = Notification.find_by!(recipient: alice)

      expect(notification).to be_mention
      expect(notification.metadata).to include('lounge_post_id' => lounge_post.id, 'lounge_reply_id' => LoungeReply.last.id, 'target_type' => 'lounge_reply', 'actor_username' => 'author')
    end

    it 'ignores self mentions' do
      expect { create_lounge_post_inline(body: 'Hi @author') }.not_to change(Notification, :count)
    end

    it 'ignores unknown mentions' do
      expect { create_lounge_post_inline(body: 'Hi @ghost') }.not_to change(Notification, :count)
    end

    it 'limits active mentions to 10 users' do
      mentioned_users = create_mentioned_users
      body = mentioned_users.map { |mentioned_user| "@#{mentioned_user.username}" }.join(' ')

      expect { create_lounge_post_inline(body: body) }.to change(Notification, :count).by(10)

      expect(LoungePost.last.notifications.order(:id).pluck(:recipient_id)).to eq(mentioned_users.first(10).map(&:id))
    end

    it 'creates one notification for duplicate mentions' do
      alice

      expect { create_lounge_post_inline(body: 'Hi @alice and @alice') }.to change(Notification, :count).by(1)
    end

    it 'returns only active mentions in payload' do
      alice

      create_lounge_post(params: { lounge_post: { body: 'Hi @alice @author @ghost' } }, headers: auth_headers)

      expect(response_json['lounge_post']['mentioned_users']).to eq([ { 'id' => alice.id, 'username' => 'alice' } ])
    end

    it 'notifies the lounge post author when someone replies' do
      lounge_post = create(:lounge_post, user: author)

      expect { create_lounge_reply_inline(lounge_post: lounge_post, body: 'Replying', headers: alice_headers) }.to change(Notification, :count).by(1)

      notification = Notification.find_by!(recipient: author)

      expect(notification).to be_reply
      expect(notification.actor).to eq(alice)
      expect(notification.notifiable).to eq(LoungeReply.last)
      expect(notification.metadata).to include('lounge_post_id' => lounge_post.id, 'lounge_reply_id' => LoungeReply.last.id, 'target_type' => 'lounge_reply', 'actor_username' => 'alice')
    end

    it 'does not notify the lounge post author when replying to own post' do
      lounge_post = create(:lounge_post, user: author)

      expect { create_lounge_reply_inline(lounge_post: lounge_post, body: 'Replying to myself', headers: auth_headers) }.not_to change(Notification, :count)
    end

    it 'persists notifications for offline users' do
      alice

      create_lounge_post_inline(body: 'Hi @alice')

      expect(Notification.exists?(recipient: alice, actor: author, notifiable: LoungePost.last, kind: 'mention')).to be(true)
    end
  end

  def lounge_post_payload(id)
    response_json['lounge_posts'].find { |post| post['id'] == id }
  end

  def expect_lounge_post_shape(payload)
    expect(payload.keys).to match_array(expected_lounge_post_keys)
    expect(payload['author'].keys).to match_array(%w[id username role avatar_url online])
  end

  def expected_lounge_post_keys
    %w[
      id body created_at author mentioned_users reaction_score my_reaction
      can_react can_edit can_delete bookmarked can_bookmark subscribed
      can_subscribe can_report replies_count images poll
    ]
  end

  def expect_index_serialization_context_for(lounge_post, current_user)
    expect(LoungePosts::IndexSerializationContextBuilder).to have_received(:new).with(
      lounge_posts: [ lounge_post ],
      current_user: current_user
    )
  end

  def expect_lounge_reply_shape(payload)
    expect(payload.keys).to match_array(expected_lounge_reply_keys)
    expect(payload['author'].keys).to match_array(%w[id username role avatar_url online])
  end

  def expected_lounge_reply_keys
    %w[
      id lounge_post_id body created_at author images can_edit can_delete
      reaction_score my_reaction can_react bookmarked can_bookmark can_report
      mentioned_users
    ]
  end

  def expect_replies_serialization_context_for(replies, current_user)
    expect(LoungePosts::RepliesSerializationContextBuilder).to have_received(:new).with(
      replies: replies,
      current_user: current_user
    )
  end

  def stub_lounge_posts_index_payload_builder(lounge_posts)
    payload = {
      lounge_posts: lounge_posts,
      serialization_context: lounge_post_serialization_context,
      pagination: { has_more: false }
    }
    index_payload_builder = instance_double(LoungePosts::IndexPayloadBuilder, call: payload)

    allow(LoungePosts::IndexPayloadBuilder).to receive(:new).and_return(index_payload_builder)
    allow(LoungePostBlueprint).to receive(:render_as_hash).and_return(
      lounge_posts.map { |lounge_post| { id: lounge_post.id } }
    )
  end

  def expect_lounge_posts_index_payload_builder_with(limit)
    expect(LoungePosts::IndexPayloadBuilder).to have_received(:new).with(
      current_user: nil,
      params: request_params_including(limit: limit)
    )
  end

  def expect_index_response_for(lounge_post)
    expect(response_json).to eq(
      'lounge_posts' => [ { 'id' => lounge_post.id } ],
      'pagination' => { 'has_more' => false }
    )
  end

  def stub_lounge_post_show_query(lounge_post)
    show_query = instance_double(LoungePosts::ShowQuery, call: lounge_post)

    allow(LoungePosts::ShowQuery).to receive(:new).and_return(show_query)
    allow(LoungePostBlueprint).to receive(:render_as_hash).and_return(id: lounge_post.id)
  end

  def stub_lounge_post_create_service(lounge_post)
    create_service = instance_double(LoungePosts::CreateService, call: lounge_post)

    allow(LoungePosts::CreateService).to receive(:new).and_return(create_service)
    allow(LoungePostBlueprint).to receive(:render_as_hash).and_return(id: lounge_post.id)
  end

  def expect_lounge_post_create_service_with(user)
    expect(LoungePosts::CreateService).to have_received(:new).with(
      current_user: user,
      attributes: permitted_lounge_post_attributes('Hello from the lounge'),
      poll_params: nil,
      image_files: nil
    )
  end

  def stub_lounge_post_update_service
    update_service = instance_double(LoungePosts::UpdateService, call: lounge_post)

    allow(LoungePosts::UpdateService).to receive(:new).and_return(update_service)
    allow(LoungePostBlueprint).to receive(:render_as_hash).and_return(id: lounge_post.id, body: 'Updated body')
  end

  def expect_lounge_post_update_service_with(user, id)
    expect(LoungePosts::UpdateService).to have_received(:new).with(
      current_user: user,
      id: id.to_s,
      attributes: permitted_lounge_post_attributes('Updated body')
    )
  end

  def stub_lounge_post_destroy_service
    destroy_service = instance_double(LoungePosts::DestroyService, call: nil)

    allow(LoungePosts::DestroyService).to receive(:new).and_return(destroy_service)
  end

  def permitted_lounge_post_attributes(body)
    satisfy do |attributes|
      attributes.permitted? && attributes.to_h == { 'body' => body }
    end
  end

  def lounge_post_serialization_context
    {
      bookmarked_lounge_post_ids_by_current_user: {},
      subscribed_lounge_post_ids_by_current_user: {},
      mentioned_users_by_lounge_post_id: {}
    }
  end

  def expect_lounge_post_blueprint_with(value, current_user)
    expect(LoungePostBlueprint).to have_received(:render_as_hash).with(
      value,
      hash_including(current_user: current_user)
    )
  end

  def request_params_including(expected_params)
    satisfy do |request_params|
      expected_params.all? { |key, value| request_params[key] == value }
    end
  end

  def lounge_posts_with_viewer_state
    5.times do |index|
      lounge_post = create(:lounge_post, user: owner, body: "Hello @#{mentioned_user.username} #{index}")
      create(:reaction, user: viewer, reactable: lounge_post, kind: 'like')
      create(:bookmark, user: viewer, bookmarkable: lounge_post) if index.even?
      create(:subscription, user: viewer, subscribable: lounge_post) if index.odd?
    end
  end

  def capture_sql_queries
    queries = []
    subscriber = ActiveSupport::Notifications.subscribe('sql.active_record') do |_name, _started, _finished, _id, payload|
      next if payload[:cached] || payload[:name].to_s.match?(/SCHEMA|TRANSACTION/)

      queries << payload[:sql].squish
    end

    yield

    queries
  ensure
    ActiveSupport::Notifications.unsubscribe(subscriber) if subscriber
  end

  def bookmark_queries(queries)
    queries.select { |sql| sql.include?('FROM "bookmarks"') }
  end

  def subscription_queries(queries)
    queries.select { |sql| sql.include?('FROM "subscriptions"') }
  end

  def mention_user_queries(queries)
    queries.select { |sql| sql.include?('FROM "users"') && sql.include?('"users"."username"') }
  end

  def create_lounge_post_inline(body:)
    create_lounge_post(params: { lounge_post: { body: body } }, headers: auth_headers)
    Notifications::CreateMentionNotificationsJob.drain
  end

  def create_lounge_reply_inline(lounge_post:, body:, headers:)
    post "/lounge_posts/#{lounge_post.id}/replies", params: { lounge_reply: { body: body } }, headers: headers
    Notifications::CreateMentionNotificationsJob.drain
    Notifications::CreateLoungeReplyNotificationJob.drain
  end

  def create_mentioned_users
    Array.new(11) do |index|
      create(:user, username: "mention_lounge_#{index}", email: "mention-lounge-#{index}@example.com")
    end
  end

  def create_lounge_post(params: post_params, headers: {})
    post '/lounge_posts', params: params, headers: headers
  end

  def update_lounge_post(params: update_params, headers: {})
    patch "/lounge_posts/#{lounge_post.id}", params: params, headers: headers
  end

  def delete_lounge_post(headers: {})
    delete "/lounge_posts/#{lounge_post.id}", headers: headers
  end

  def update_lounge_post_reaction(params: reaction_params, headers: {})
    put "/lounge_posts/#{lounge_post.id}/reaction", params: params, headers: headers
  end

  def get_lounge_post_reaction_details
    get "/lounge_posts/#{lounge_post.id}/reactions"
  end

  def get_lounge_replies(headers: {})
    get "/lounge_posts/#{lounge_post.id}/replies", headers: headers
  end

  def create_lounge_reply(params: reply_params, headers: {})
    post "/lounge_posts/#{lounge_post.id}/replies", params: params, headers: headers
  end

  def update_lounge_reply(params: reply_update_params, headers: {})
    patch "/lounge_posts/#{lounge_post.id}/replies/#{lounge_reply.id}", params: params, headers: headers
  end

  def delete_lounge_reply(headers: {})
    delete "/lounge_posts/#{lounge_post.id}/replies/#{lounge_reply.id}", headers: headers
  end

  def update_lounge_reply_reaction(params: reply_reaction_params, headers: {})
    put "/lounge_posts/#{lounge_post.id}/replies/#{lounge_reply.id}/reaction", params: params, headers: headers
  end

  def get_lounge_reply_reaction_details
    get "/lounge_posts/#{lounge_post.id}/replies/#{lounge_reply.id}/reactions"
  end
end
