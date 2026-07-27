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

    let(:render_options) { [] }

    before do
      allow(Conversations::SerializationQuery).to receive(:new).and_call_original
      allow(ConversationBlueprint).to receive(:render_as_hash) do |rendered_conversation, options|
        render_options << options
        { id: rendered_conversation.id }
      end
    end

    it 'loads the conversation through the serialization query' do
      call_service

      expect(Conversations::SerializationQuery).to have_received(:new).with(id: conversation.id).once
    end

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

    it 'passes precomputed serialization context to each conversation render' do
      call_service

      expect(render_options.map { |options| options[:current_user] }).to contain_exactly(nil, sender, recipient)
      expect(render_options).to all(include(*precomputed_context_keys))
    end
  end

  def precomputed_context_keys
    %i[
      unread_counts_by_conversation_id
      heart_counts_by_message_id
      hearted_message_ids_by_current_user
      read_receipts_by_message_id
    ]
  end
end
