RSpec.describe Messaging::Broadcaster do
  let(:sender) { create(:user) }
  let(:recipient) { create(:user) }
  let(:non_member) { create(:user) }
  let(:conversation) { create(:conversation, created_by: sender, participant_users: [ sender, recipient ]) }
  let(:message) { create(:message, conversation: conversation, user: sender) }

  before do
    allow(ConversationChannel).to receive(:broadcast_to)
    allow(CurrentUserConversationsChannel).to receive(:broadcast_to)
  end

  describe '.message_created' do
    subject(:call_service) { described_class.message_created(message) }

    it 'broadcasts a message_created event to the conversation stream' do
      call_service

      expect(ConversationChannel).to have_received(:broadcast_to).with(
        conversation,
        hash_including(event: 'message_created', conversation_id: conversation.id)
      )
    end
  end

  describe '.message_read' do
    subject(:call_service) { described_class.message_read(conversation, recipient, message.id) }

    it 'broadcasts a message_read event to the conversation stream' do
      call_service

      expect(ConversationChannel).to have_received(:broadcast_to).with(
        conversation,
        hash_including(event: 'message_read', user_id: recipient.id, last_read_message_id: message.id)
      )
    end
  end

  describe '.message_reacted' do
    subject(:call_service) { described_class.message_reacted(message) }

    let(:reaction) { create(:message_reaction, message: message, user: recipient, kind: 'heart') }

    it 'broadcasts a message_reacted event to the conversation stream' do
      reaction
      call_service

      expect(ConversationChannel).to have_received(:broadcast_to).with(
        conversation,
        hash_including(event: 'message_reacted', heart_count: 1, hearted_user_ids: [ recipient.id ])
      )
    end
  end

  describe '.conversation_updated' do
    subject(:call_service) { described_class.conversation_updated(conversation) }

    it 'broadcasts to the conversation stream' do
      call_service

      expect(ConversationChannel).to have_received(:broadcast_to).with(
        conversation,
        hash_including(event: 'conversation_updated', conversation_id: conversation.id)
      )
    end

    it 'broadcasts only to conversation members' do
      call_service

      expect(CurrentUserConversationsChannel).to have_received(:broadcast_to).with(sender, anything)
      expect(CurrentUserConversationsChannel).to have_received(:broadcast_to).with(recipient, anything)
      expect(CurrentUserConversationsChannel).not_to have_received(:broadcast_to).with(non_member, anything)
    end
  end
end
