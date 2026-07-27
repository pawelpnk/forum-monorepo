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
    subject(:perform_request) do
      get "/conversations/#{conversation.id}/messages",
          params: request_params,
          headers: headers
    end

    let(:headers) { auth_headers }
    let(:request_params) { {} }
    let(:first_message) { create(:message, conversation: conversation, user: user, body: 'First') }
    let(:second_message) { create(:message, conversation: conversation, user: other_user, body: 'Second') }
    let(:messages) { create_list(:message, message_count, conversation: conversation, user: user) }
    let(:message_count) { 25 }

    context 'when requester is a member' do
      it 'renders serialized messages and metadata from index payload builder' do
        stub_messages_index_payload_builder([ first_message ])

        perform_request

        expect_messages_index_payload_builder_with(user)
        expect_message_blueprint_with([ first_message ], user)
        expect_messages_index_response_for(first_message)
      end

      it 'lists messages oldest first' do
        first_message
        second_message

        perform_request

        expect(response).to have_http_status(:ok)
        expect(response_json['messages'].pluck('id')).to eq([ first_message.id, second_message.id ])
      end

      it 'does not expose author email' do
        first_message

        perform_request

        expect(response_json['messages'].first['author']).not_to have_key('email')
      end
    end

    context 'without pagination params' do
      it 'returns the latest twenty messages by default' do
        messages

        perform_request

        expect(response_json['messages'].pluck('id')).to eq(messages.last(20).map(&:id))
        expect(response_json['has_more']).to be(true)
        expect(response_json['next_before_id']).to eq(messages[5].id)
      end

      it 'keeps pagination response shape unchanged' do
        messages

        perform_request

        expect(response_json.keys).to include('messages', 'next_before_id', 'has_more')
      end
    end

    context 'with limit above the maximum' do
      let(:message_count) { 60 }
      let(:request_params) { { limit: 75 } }

      it 'caps pagination at fifty messages' do
        messages

        perform_request

        expect(response_json['messages'].pluck('id')).to eq(messages.last(50).map(&:id))
      end
    end

    context 'with before_id' do
      let(:request_params) { { before_id: messages[10].id, limit: 5 } }

      it 'paginates messages' do
        messages

        perform_request

        expect(response_json['messages'].pluck('id')).to eq(messages[5..9].map(&:id))
        expect(response_json['has_more']).to be(true)
      end
    end

    context 'when requester is not a member' do
      let(:headers) { non_member_headers }

      it 'does not list messages' do
        perform_request

        expect(response).to have_http_status(:not_found)
      end
    end
  end

  describe 'POST /conversations/:conversation_id/messages' do
    subject(:perform_request) do
      post "/conversations/#{conversation.id}/messages",
           params: message_params,
           headers: headers
    end

    let(:headers) { auth_headers }
    let(:message_params) { { message: { body: 'Hello in private' } } }

    context 'without authentication' do
      let(:headers) { {} }

      it 'requires authentication' do
        perform_request

        expect(response).to have_http_status(:unauthorized)
      end
    end

    context 'when requester is a member' do
      it 'renders created message from create service with created status' do
        message = create(:message, conversation: conversation, user: user)
        stub_messages_create_service(message)

        perform_request

        expect_messages_create_service_with(user)
        expect_message_blueprint_with(message, user)
        expect(response).to have_http_status(:created)
        expect(response_json).to eq('message' => { 'id' => message.id })
      end

      it 'creates a message' do
        expect { perform_request }.to change(Message, :count).by(1)

        expect(response).to have_http_status(:created)
        expect(response_json['message']).to include('body' => 'Hello in private', 'mine' => true)
        expect(response_json['message']['author']).to include('id' => user.id, 'username' => user.username, 'online' => true)
      end

      it 'does not expose author email' do
        perform_request

        expect(response_json['message']['author']).not_to have_key('email')
      end

      it 'does not expose author last_seen_at' do
        perform_request

        expect(response_json['message']['author']).not_to have_key('last_seen_at')
      end

      it 'updates conversation last_message' do
        perform_request

        expect(conversation.reload.last_message).to eq(Message.last)
      end

      it 'broadcasts websocket events' do
        allow(Messaging::Broadcaster).to receive(:message_created)
        allow(Messaging::Broadcaster).to receive(:conversation_updated)

        perform_request

        expect(Messaging::Broadcaster).to have_received(:message_created).with(Message.last)
        expect(Messaging::Broadcaster).to have_received(:conversation_updated).with(conversation)
      end

      it 'broadcasts conversation list updates to members' do
        allow(CurrentUserConversationsChannel).to receive(:broadcast_to)

        perform_request

        expected_payload = hash_including(event: 'conversation_updated', conversation_id: conversation.id)
        expect(CurrentUserConversationsChannel).to have_received(:broadcast_to).with(user, expected_payload)
        expect(CurrentUserConversationsChannel).to have_received(:broadcast_to).with(other_user, expected_payload)
      end

      it 'does not broadcast conversation list updates to non-members' do
        allow(CurrentUserConversationsChannel).to receive(:broadcast_to)

        perform_request

        expect(CurrentUserConversationsChannel).not_to have_received(:broadcast_to).with(non_member, anything)
      end

      it 'creates notifications for inactive recipients' do
        expect { perform_request }.to change(Notification, :count).by(1)

        notification = Notification.last
        expect(notification.kind).to eq('message')
        expect(notification.recipient).to eq(other_user)
        expect(notification.actor).to eq(user)
      end

      it 'stores message notification metadata' do
        perform_request

        metadata = Notification.last.metadata
        expect(metadata['conversation_id']).to eq(conversation.id)
        expect(metadata['message_id']).to eq(Message.last.id)
        expect(metadata['actor_username']).to eq(user.username)
        expect(metadata['target_type']).to eq('conversation')
      end

      it 'publishes message notifications' do
        perform_request

        notification = Notification.last
        expect(Notifications::Publisher).to have_received(:publish_created).with(notification)
      end

      it 'does not notify the sender' do
        perform_request

        expect(Notification.where(recipient: user)).to be_empty
      end

      it 'does not create global notifications for recently active recipients' do
        conversation.conversation_memberships.find_by!(user: other_user).update!(last_read_at: Time.current)

        expect { perform_request }.not_to change(Notification, :count)
      end
    end

    context 'with unicode emoji body' do
      let(:message_params) { { message: { body: 'Hello 😂 ❤️ test' } } }

      it 'persists and serializes the emoji body' do
        perform_request

        expect(Message.last.body).to eq('Hello 😂 ❤️ test')
        expect(response_json['message']).to include('body' => 'Hello 😂 ❤️ test')
      end
    end

    context 'when requester is not a member' do
      let(:headers) { non_member_headers }

      it 'does not create messages' do
        expect { perform_request }.not_to change(Message, :count)

        expect(response).to have_http_status(:not_found)
      end
    end
  end

  describe 'PATCH /conversations/:conversation_id/read' do
    subject(:perform_request) do
      patch "/conversations/#{conversation.id}/read",
            params: { message_id: message.id },
            headers: headers
    end

    let(:headers) { auth_headers }
    let(:message) { create(:message, conversation: conversation, user: other_user) }

    context 'when requester is a member' do
      it 'renders read response service payload' do
        stub_messages_read_response_service

        perform_request

        expect_messages_read_response_service_with(user, message.id)
        expect(response_json).to eq(
          'last_read_message_id' => message.id,
          'last_read_at' => '2035-01-01T12:00:00Z'
        )
      end

      it 'marks the current membership as read' do
        perform_request

        membership = conversation.conversation_memberships.find_by!(user: user)
        expect(response).to have_http_status(:ok)
        expect(membership.reload.last_read_message_id).to eq(message.id)
        expect(membership.last_read_at).to be_present
      end

      it 'broadcasts conversation list updates when unread state changes' do
        allow(Messaging::Broadcaster).to receive(:message_read)
        allow(Messaging::Broadcaster).to receive(:conversation_updated)

        perform_request

        expect(Messaging::Broadcaster).to have_received(:message_read).with(conversation, user, message.id)
        expect(Messaging::Broadcaster).to have_received(:conversation_updated).with(conversation)
      end
    end

    context 'when requester is not a member' do
      let(:headers) { non_member_headers }

      it 'does not mark read' do
        perform_request

        expect(response).to have_http_status(:not_found)
      end
    end

    context 'when another direct participant marks the message read' do
      let(:headers) { other_auth_headers }
      let(:message) { create(:message, conversation: conversation, user: user) }

      it 'reflects direct read status in message payload' do
        perform_request
        get "/conversations/#{conversation.id}/messages", headers: auth_headers

        payload = response_json['messages'].first
        expect(payload['read_by'].pluck('id')).to contain_exactly(user.id, other_user.id)
        expect(payload['unread_by']).to eq([])
      end

      it 'does not expose read receipt email' do
        perform_request
        get "/conversations/#{conversation.id}/messages", headers: auth_headers

        payload = response_json['messages'].first
        expect(payload['read_by'].first).not_to have_key('email')
      end
    end

    context 'when another room participant marks the message read' do
      let(:conversation) do
        create(:conversation, :room, created_by: user, participant_users: [ user, other_user, third_user ])
      end
      let(:headers) { other_auth_headers }
      let(:message) { create(:message, conversation: conversation, user: user) }

      it 'reflects room read_by and unread_by status' do
        perform_request
        get "/conversations/#{conversation.id}/messages", headers: auth_headers

        payload = response_json['messages'].first
        expect(payload['read_by'].pluck('id')).to contain_exactly(user.id, other_user.id)
        expect(payload['unread_by'].pluck('id')).to eq([ third_user.id ])
      end
    end
  end

  def stub_messages_index_payload_builder(messages)
    payload = { messages: messages, metadata: { next_before_id: messages.first.id, has_more: true } }
    index_payload_builder = instance_double(Messages::IndexPayloadBuilder, call: payload)

    allow(Messages::IndexPayloadBuilder).to receive(:new).and_return(index_payload_builder)
    allow(MessageBlueprint).to receive(:render_as_hash).and_return(messages.map { |message| { id: message.id } })
  end

  def expect_messages_index_payload_builder_with(current_user)
    expect(Messages::IndexPayloadBuilder).to have_received(:new).with(
      current_user: current_user,
      conversation_id: conversation.id.to_s,
      before_id: nil,
      limit: nil
    )
  end

  def expect_message_blueprint_with(value, current_user)
    expect(MessageBlueprint).to have_received(:render_as_hash).with(
      value,
      hash_including(current_user: current_user)
    )
  end

  def expect_messages_index_response_for(message)
    expect(response_json).to eq(
      'messages' => [ { 'id' => message.id } ],
      'next_before_id' => message.id,
      'has_more' => true
    )
  end

  def stub_messages_create_service(message)
    create_service = instance_double(Messages::CreateService, call: message)

    allow(Messages::CreateService).to receive(:new).and_return(create_service)
    allow(MessageBlueprint).to receive(:render_as_hash).and_return(id: message.id)
  end

  def expect_messages_create_service_with(current_user)
    expect(Messages::CreateService).to have_received(:new).with(
      current_user: current_user,
      conversation_id: conversation.id.to_s,
      body: 'Hello in private',
      images: nil
    )
  end

  def stub_messages_read_response_service
    payload = { last_read_message_id: message.id, last_read_at: '2035-01-01T12:00:00Z' }
    read_response_service = instance_double(Messages::ReadResponseService, call: payload)

    allow(Messages::ReadResponseService).to receive(:new).and_return(read_response_service)
  end

  def expect_messages_read_response_service_with(current_user, message_id)
    expect(Messages::ReadResponseService).to have_received(:new).with(
      current_user: current_user,
      conversation_id: conversation.id.to_s,
      message_id: message_id.to_s
    )
  end
end
