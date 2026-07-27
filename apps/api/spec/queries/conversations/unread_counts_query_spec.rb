RSpec.describe Conversations::UnreadCountsQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(
        conversation_ids: conversation_ids,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:conversation) { create(:conversation, :room, created_by: other_user, participant_users: participants) }
    let(:other_conversation) { create(:conversation, :room, created_by: other_user, participant_users: participants) }
    let(:participants) { [ current_user, other_user ].compact }
    let(:conversation_ids) { [ conversation.id, other_conversation.id ] }

    before do
      next if current_user.blank? || conversation_ids.empty?

      read_message = create(:message, conversation: conversation, user: other_user)
      create(:message, conversation: conversation, user: other_user)
      create(:message, conversation: conversation, user: current_user)
      create(:message, conversation: other_conversation, user: other_user)
      create(:message, conversation: other_conversation, user: other_user)
      create(:message, conversation: other_conversation, user: current_user)

      conversation
        .conversation_memberships
        .find_by!(user: current_user)
        .update!(last_read_message: read_message)
    end

    it 'returns unread counts grouped by conversation id' do
      expect(result).to eq(
        conversation.id => 1,
        other_conversation.id => 2
      )
    end

    context 'without current user' do
      let(:current_user) { nil }
      let(:conversation_ids) { [ 1 ] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end

    context 'without conversation ids' do
      let(:conversation_ids) { [] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end
  end
end
