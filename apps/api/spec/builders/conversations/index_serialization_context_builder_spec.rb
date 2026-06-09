RSpec.describe Conversations::IndexSerializationContextBuilder do
  describe '#call' do
    subject(:result) do
      described_class.new(
        conversations: conversations,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user, username: 'current_user') }
    let(:other_user) { create(:user, username: 'other_user') }
    let(:unread_user) { create(:user, username: 'unread_user') }
    let(:heart_user) { create(:user, username: 'heart_user') }
    let(:participants) { [ current_user, other_user, unread_user, heart_user ].compact }
    let(:conversation) { create(:conversation, :room, created_by: other_user, participant_users: participants) }
    let(:other_conversation) { create(:conversation, :room, created_by: other_user, participant_users: participants) }
    let(:last_message) { create(:message, conversation: conversation, user: other_user, body: 'Last message') }
    let(:other_last_message) { create(:message, conversation: other_conversation, user: other_user, body: 'Other last message') }
    let(:conversations) { [ conversation, other_conversation ] }

    before do
      next if conversations.empty?

      conversation.update!(last_message: last_message)
      other_conversation.update!(last_message: other_last_message)

      if current_user
        conversation
          .conversation_memberships
          .find_by!(user: current_user)
          .update!(last_read_message: last_message)

        other_conversation
          .conversation_memberships
          .find_by!(user: current_user)
          .update!(last_read_message_id: nil)

        create(:message_reaction, :heart, message: last_message, user: current_user)
      end

      conversation
        .conversation_memberships
        .find_by!(user: other_user)
        .update!(last_read_message: last_message)

      conversation
        .conversation_memberships
        .find_by!(user: unread_user)
        .update!(last_read_message_id: nil)

      conversation
        .conversation_memberships
        .find_by!(user: heart_user)
        .update!(last_read_message: last_message)

      create(:message_reaction, :heart, message: last_message, user: heart_user)
      create(:message_reaction, :heart, message: other_last_message, user: heart_user)

      conversation.reload
      other_conversation.reload
    end

    it 'builds unread counts by conversation id' do
      expect(result[:unread_counts_by_conversation_id]).to eq(
        other_conversation.id => 1
      )
    end

    it 'builds heart counts by last message id' do
      expect(result[:heart_counts_by_message_id]).to include(
        last_message.id => 2,
        other_last_message.id => 1
      )
    end

    it 'builds hearted message ids for current user' do
      expect(result[:hearted_message_ids_by_current_user]).to eq(
        last_message.id => true
      )
    end

    it 'builds read receipts by last message id' do # rubocop:disable RSpec/ExampleLength
      expect(result[:read_receipts_by_message_id][last_message.id]).to eq(
        read_by: [
          { id: current_user.id, username: 'current_user' },
          { id: other_user.id, username: 'other_user' },
          { id: heart_user.id, username: 'heart_user' }
        ],
        unread_by: [
          { id: unread_user.id, username: 'unread_user' }
        ]
      )
    end

    context 'without current user' do
      let(:current_user) { nil }

      it 'returns empty unread counts' do
        expect(result[:unread_counts_by_conversation_id]).to eq({})
      end

      it 'returns empty hearted message ids' do
        expect(result[:hearted_message_ids_by_current_user]).to eq({})
      end
    end

    context 'without conversations' do
      let(:conversations) { [] }

      it 'returns empty unread counts' do
        expect(result[:unread_counts_by_conversation_id]).to eq({})
      end

      it 'returns empty heart counts' do
        expect(result[:heart_counts_by_message_id]).to eq({})
      end

      it 'returns empty hearted message ids' do
        expect(result[:hearted_message_ids_by_current_user]).to eq({})
      end

      it 'returns empty read receipts' do
        expect(result[:read_receipts_by_message_id]).to eq({})
      end
    end
  end
end
