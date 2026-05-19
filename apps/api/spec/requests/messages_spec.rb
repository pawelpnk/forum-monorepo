RSpec.describe 'Messages', type: :request do
  let(:user) { create(:user) }
  let(:other_user) { create(:user) }
  let(:third_user) { create(:user) }
  let(:non_member) { create(:user) }
  let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
  let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
  let(:other_auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: other_user).call}" } }
  let(:non_member_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: non_member).call}" } }

  before do
    allow(Notifications::Publisher).to receive(:publish_created)
  end

  describe 'GET /conversations/:conversation_id/messages' do
    it 'lists messages for members oldest first' do
      first_message = create(:message, conversation: conversation, user: user, body: 'First')
      second_message = create(:message, conversation: conversation, user: other_user, body: 'Second')

      get "/conversations/#{conversation.id}/messages", headers: auth_headers

      expect(response).to have_http_status(:ok)
      expect(response_json['messages'].pluck('id')).to eq([ first_message.id, second_message.id ])
    end

    it 'does not list messages for non-members' do
      get "/conversations/#{conversation.id}/messages", headers: non_member_headers

      expect(response).to have_http_status(:not_found)
    end

    it 'returns the latest twenty messages by default' do
      messages = create_list(:message, 25, conversation: conversation, user: user)

      get "/conversations/#{conversation.id}/messages", headers: auth_headers

      expect(response_json['messages'].pluck('id')).to eq(messages.last(20).map(&:id))
      expect(response_json['has_more']).to be(true)
      expect(response_json['next_before_id']).to eq(messages[5].id)
    end

    it 'paginates with before_id' do
      messages = create_list(:message, 25, conversation: conversation, user: user)

      get "/conversations/#{conversation.id}/messages",
          params: { before_id: messages[10].id, limit: 5 },
          headers: auth_headers

      expect(response_json['messages'].pluck('id')).to eq(messages[5..9].map(&:id))
      expect(response_json['has_more']).to be(true)
    end
  end

  describe 'POST /conversations/:conversation_id/messages' do
    let(:message_params) { { message: { body: 'Hello in private' } } }

    it 'requires authentication' do
      post "/conversations/#{conversation.id}/messages", params: message_params

      expect(response).to have_http_status(:unauthorized)
    end

    it 'creates a message for members' do
      expect {
        post "/conversations/#{conversation.id}/messages", params: message_params, headers: auth_headers
      }.to change(Message, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response_json['message']).to include('body' => 'Hello in private', 'mine' => true)
      expect(response_json['message']['author']).to include('id' => user.id, 'username' => user.username)
    end

    it 'does not create messages for non-members' do
      expect {
        post "/conversations/#{conversation.id}/messages", params: message_params, headers: non_member_headers
      }.not_to change(Message, :count)

      expect(response).to have_http_status(:not_found)
    end

    it 'updates conversation last_message' do
      post "/conversations/#{conversation.id}/messages", params: message_params, headers: auth_headers

      expect(conversation.reload.last_message).to eq(Message.last)
    end

    it 'broadcasts websocket events' do
      allow(Messaging::Broadcaster).to receive(:message_created).and_call_original
      allow(Messaging::Broadcaster).to receive(:conversation_updated).and_call_original

      post "/conversations/#{conversation.id}/messages", params: message_params, headers: auth_headers

      expect(Messaging::Broadcaster).to have_received(:message_created).with(Message.last)
      expect(Messaging::Broadcaster).to have_received(:conversation_updated).with(conversation)
    end

    it 'broadcasts conversation list updates to members' do
      allow(CurrentUserConversationsChannel).to receive(:broadcast_to)

      post "/conversations/#{conversation.id}/messages", params: message_params, headers: auth_headers

      expected_payload = hash_including(event: 'conversation_updated', conversation_id: conversation.id)
      expect(CurrentUserConversationsChannel).to have_received(:broadcast_to).with(user, expected_payload)
      expect(CurrentUserConversationsChannel).to have_received(:broadcast_to).with(other_user, expected_payload)
    end

    it 'does not broadcast conversation list updates to non-members' do
      allow(CurrentUserConversationsChannel).to receive(:broadcast_to)

      post "/conversations/#{conversation.id}/messages", params: message_params, headers: auth_headers

      expect(CurrentUserConversationsChannel).not_to have_received(:broadcast_to).with(non_member, anything)
    end

    it 'creates notifications for inactive recipients' do
      expect {
        post "/conversations/#{conversation.id}/messages", params: message_params, headers: auth_headers
      }.to change(Notification, :count).by(1)

      notification = Notification.last
      expect(notification.kind).to eq('message')
      expect(notification.recipient).to eq(other_user)
      expect(notification.actor).to eq(user)
    end

    it 'stores message notification metadata' do
      post "/conversations/#{conversation.id}/messages", params: message_params, headers: auth_headers

      metadata = Notification.last.metadata
      expect(metadata['conversation_id']).to eq(conversation.id)
      expect(metadata['message_id']).to eq(Message.last.id)
      expect(metadata['actor_username']).to eq(user.username)
      expect(metadata['target_type']).to eq('conversation')
    end

    it 'publishes message notifications' do
      post "/conversations/#{conversation.id}/messages", params: message_params, headers: auth_headers

      notification = Notification.last
      expect(Notifications::Publisher).to have_received(:publish_created).with(notification)
    end

    it 'does not notify the sender' do
      post "/conversations/#{conversation.id}/messages", params: message_params, headers: auth_headers

      expect(Notification.where(recipient: user)).to be_empty
    end

    it 'does not create global notifications for recently active recipients' do
      conversation.conversation_memberships.find_by!(user: other_user).update!(last_read_at: Time.current)

      expect {
        post "/conversations/#{conversation.id}/messages", params: message_params, headers: auth_headers
      }.not_to change(Notification, :count)
    end
  end

  describe 'PATCH /conversations/:conversation_id/read' do
    it 'marks the current membership as read' do
      message = create(:message, conversation: conversation, user: other_user)

      patch "/conversations/#{conversation.id}/read", params: { message_id: message.id }, headers: auth_headers

      membership = conversation.conversation_memberships.find_by!(user: user)
      expect(response).to have_http_status(:ok)
      expect(membership.reload.last_read_message_id).to eq(message.id)
      expect(membership.last_read_at).to be_present
    end

    it 'broadcasts conversation list updates when unread state changes' do
      message = create(:message, conversation: conversation, user: other_user)
      allow(Messaging::Broadcaster).to receive(:message_read)
      allow(Messaging::Broadcaster).to receive(:conversation_updated)

      patch "/conversations/#{conversation.id}/read", params: { message_id: message.id }, headers: auth_headers

      expect(Messaging::Broadcaster).to have_received(:message_read).with(conversation, user, message.id)
      expect(Messaging::Broadcaster).to have_received(:conversation_updated).with(conversation)
    end

    it 'does not mark read for non-members' do
      message = create(:message, conversation: conversation, user: other_user)

      patch "/conversations/#{conversation.id}/read", params: { message_id: message.id }, headers: non_member_headers

      expect(response).to have_http_status(:not_found)
    end

    it 'reflects direct read status in message payload' do
      message = create(:message, conversation: conversation, user: user)

      patch "/conversations/#{conversation.id}/read", params: { message_id: message.id }, headers: other_auth_headers
      get "/conversations/#{conversation.id}/messages", headers: auth_headers

      payload = response_json['messages'].first
      expect(payload['read_by'].pluck('id')).to contain_exactly(user.id, other_user.id)
      expect(payload['unread_by']).to eq([])
    end

    it 'reflects room read_by and unread_by status' do
      room = create(:conversation, :room, created_by: user, participant_users: [ user, other_user, third_user ])
      message = create(:message, conversation: room, user: user)

      patch "/conversations/#{room.id}/read", params: { message_id: message.id }, headers: other_auth_headers
      get "/conversations/#{room.id}/messages", headers: auth_headers

      payload = response_json['messages'].first
      expect(payload['read_by'].pluck('id')).to contain_exactly(user.id, other_user.id)
      expect(payload['unread_by'].pluck('id')).to eq([ third_user.id ])
    end
  end
end
