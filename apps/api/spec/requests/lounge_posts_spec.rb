RSpec.describe 'Lounge posts', type: :request do
  describe 'GET /lounge_posts' do
    let(:owner) { create(:user) }
    let(:viewer) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:older_post) { create(:lounge_post, user: owner, body: 'Older lounge post', created_at: 1.hour.ago) }
    let(:newer_post) { create(:lounge_post, user: viewer, body: 'Newer lounge post', created_at: 5.minutes.ago) }
    let(:reply) { create(:lounge_reply, lounge_post: newer_post, user: owner, body: 'A reply') }
    let(:viewer_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: viewer).call}" } }
    let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }

    it 'allows guests to list lounge posts newest first' do
      older_post
      newer_post

      get '/lounge_posts'

      expect(response).to have_http_status(:ok)
      expect(response_json['lounge_posts'].map { |post| post['id'] }).to eq([ newer_post.id, older_post.id ])
    end

    it 'returns replies ordered oldest first under each post' do
      first_reply = create(:lounge_reply, lounge_post: newer_post, user: owner, body: 'First reply', created_at: 10.minutes.ago)
      second_reply = create(:lounge_reply, lounge_post: newer_post, user: viewer, body: 'Second reply', created_at: 5.minutes.ago)
      older_post

      get '/lounge_posts'

      payload = response_json['lounge_posts'].find { |post| post['id'] == newer_post.id }

      expect(payload['replies'].map { |reply_payload| reply_payload['id'] }).to eq([ first_reply.id, second_reply.id ])
    end

    it 'returns capability, mention, reaction, and reply payload fields' do
      alice = create(:user, username: 'alice', email: 'alice@example.com')
      newer_post.update!(body: 'Hello @alice and @ghost')
      reply
      create(:reaction, user: owner, reactable: newer_post, kind: 'like')

      get '/lounge_posts', headers: viewer_headers

      payload = response_json['lounge_posts'].first

      expect(payload).to include(
        'id' => newer_post.id,
        'body' => 'Hello @alice and @ghost',
        'reaction_score' => 1,
        'my_reaction' => nil,
        'can_react' => false,
        'can_edit' => true,
        'can_delete' => false
      )
      expect(payload['author']).to eq('id' => viewer.id, 'username' => viewer.username, 'role' => viewer.role)
      expect(payload['mentioned_users']).to eq([{ 'id' => alice.id, 'username' => 'alice' }])
      expect(payload['replies'].first).to include('id' => reply.id, 'lounge_post_id' => newer_post.id)
    end

    it 'returns admin capability flags' do
      newer_post.update!(created_at: 16.minutes.ago)

      get '/lounge_posts', headers: admin_headers

      expect(response_json['lounge_posts'].first).to include(
        'can_edit' => true,
        'can_delete' => true,
        'can_react' => true
      )
    end
  end

  describe 'POST /lounge_posts' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:post_params) { { lounge_post: { body: 'Hello from the lounge' } } }

    it 'allows authenticated users to create lounge posts' do
      expect { create_lounge_post(headers: auth_headers) }.to change(LoungePost, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response_json['lounge_post']).to include('body' => 'Hello from the lounge')
      expect(response_json['lounge_post']['author']).to include('id' => user.id, 'username' => user.username)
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

    it 'allows the owner to edit within 15 minutes' do
      update_lounge_post(headers: owner_headers)

      expect(response).to have_http_status(:ok)
      expect(lounge_post.reload.body).to eq('Updated body')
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

    it 'does not allow guests to create replies' do
      expect { create_lounge_reply }.not_to change(LoungeReply, :count)

      expect(response).to have_http_status(:unauthorized)
    end

    it 'shows the reply under its lounge post' do
      create_lounge_reply(headers: reply_headers)

      get '/lounge_posts'

      payload = response_json['lounge_posts'].find { |post| post['id'] == lounge_post.id }

      expect(payload['replies'].first).to include('body' => 'Reply from request spec')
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

  describe 'mentions and notifications' do
    let(:author) { create(:user, username: 'author', email: 'author@example.com') }
    let(:alice) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:bob) { create(:user, username: 'bob', email: 'bob@example.com') }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: author).call}" } }
    let(:alice_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: alice).call}" } }

    it 'creates lounge post mention notifications' do
      alice
      bob

      Sidekiq::Testing.inline! do
        expect {
          create_lounge_post(params: { lounge_post: { body: 'Hi @alice and @bob' } }, headers: auth_headers)
        }.to change(Notification, :count).by(2)
      end

      notification = Notification.find_by!(recipient: alice)

      expect(notification).to be_mention
      expect(notification.metadata).to include(
        'lounge_post_id' => LoungePost.last.id,
        'target_type' => 'lounge_post',
        'actor_username' => 'author'
      )
      expect(notification.metadata['excerpt']).to be_present
    end

    it 'creates lounge reply mention notifications' do
      lounge_post = create(:lounge_post, user: author)
      alice

      Sidekiq::Testing.inline! do
        expect {
          post "/lounge_posts/#{lounge_post.id}/replies",
               params: { lounge_reply: { body: 'Hi @alice' } },
               headers: auth_headers
        }.to change(Notification, :count).by(1)
      end

      notification = Notification.find_by!(recipient: alice)

      expect(notification).to be_mention
      expect(notification.metadata).to include(
        'lounge_post_id' => lounge_post.id,
        'lounge_reply_id' => LoungeReply.last.id,
        'target_type' => 'lounge_reply',
        'actor_username' => 'author'
      )
    end

    it 'ignores self mentions' do
      Sidekiq::Testing.inline! do
        expect {
          create_lounge_post(params: { lounge_post: { body: 'Hi @author' } }, headers: auth_headers)
        }.not_to change(Notification, :count)
      end
    end

    it 'ignores unknown mentions' do
      Sidekiq::Testing.inline! do
        expect {
          create_lounge_post(params: { lounge_post: { body: 'Hi @ghost' } }, headers: auth_headers)
        }.not_to change(Notification, :count)
      end
    end

    it 'limits active mentions to 10 users' do
      mentioned_users = Array.new(11) do |index|
        create(:user, username: "mention_lounge_#{index}", email: "mention-lounge-#{index}@example.com")
      end
      body = mentioned_users.map { |mentioned_user| "@#{mentioned_user.username}" }.join(' ')

      Sidekiq::Testing.inline! do
        expect {
          create_lounge_post(params: { lounge_post: { body: body } }, headers: auth_headers)
        }.to change(Notification, :count).by(10)
      end

      expect(LoungePost.last.notifications.order(:id).pluck(:recipient_id)).to eq(mentioned_users.first(10).map(&:id))
    end

    it 'creates one notification for duplicate mentions' do
      alice

      Sidekiq::Testing.inline! do
        expect {
          create_lounge_post(params: { lounge_post: { body: 'Hi @alice and @alice' } }, headers: auth_headers)
        }.to change(Notification, :count).by(1)
      end
    end

    it 'returns only active mentions in payload' do
      alice

      create_lounge_post(params: { lounge_post: { body: 'Hi @alice @author @ghost' } }, headers: auth_headers)

      expect(response_json['lounge_post']['mentioned_users']).to eq([{ 'id' => alice.id, 'username' => 'alice' }])
    end

    it 'notifies the lounge post author when someone replies' do
      lounge_post = create(:lounge_post, user: author)

      Sidekiq::Testing.inline! do
        expect {
          post "/lounge_posts/#{lounge_post.id}/replies", params: { lounge_reply: { body: 'Replying' } }, headers: alice_headers
        }.to change(Notification, :count).by(1)
      end

      notification = Notification.find_by!(recipient: author)

      expect(notification).to be_reply
      expect(notification.actor).to eq(alice)
      expect(notification.notifiable).to eq(LoungeReply.last)
      expect(notification.metadata).to include(
        'lounge_post_id' => lounge_post.id,
        'lounge_reply_id' => LoungeReply.last.id,
        'target_type' => 'lounge_reply',
        'actor_username' => 'alice'
      )
    end

    it 'does not notify the lounge post author when replying to own post' do
      lounge_post = create(:lounge_post, user: author)

      Sidekiq::Testing.inline! do
        expect {
          post "/lounge_posts/#{lounge_post.id}/replies", params: { lounge_reply: { body: 'Replying to myself' } }, headers: auth_headers
        }.not_to change(Notification, :count)
      end
    end

    it 'persists notifications for offline users' do
      alice

      Sidekiq::Testing.inline! do
        create_lounge_post(params: { lounge_post: { body: 'Hi @alice' } }, headers: auth_headers)
      end

      expect(Notification.exists?(recipient: alice, actor: author, notifiable: LoungePost.last, kind: 'mention')).to be(true)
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
end
