RSpec.describe ConversationMembership, type: :model do
  let(:conversation) { create(:conversation) }
  let(:user) { conversation.users.first }
  let(:membership) { conversation.conversation_memberships.find_by!(user: user) }
  let(:message) { create(:message, conversation: conversation, user: user) }
  let(:other_conversation) { create(:conversation) }
  let(:other_message) { create(:message, conversation: other_conversation) }

  describe 'associations' do
    it 'belongs to a conversation and user' do
      expect(membership.conversation).to eq(conversation)
      expect(membership.user).to eq(user)
    end
  end

  describe 'validations' do
    context 'with a duplicate user in the same conversation' do
      let(:duplicate_membership) { build(:conversation_membership, conversation: conversation, user: user) }

      it 'validates one membership per user per conversation' do
        expect(duplicate_membership).not_to be_valid
      end
    end

    context 'when last_read_message belongs to the same conversation' do
      before do
        membership.last_read_message = message
      end

      it 'allows the last_read_message' do
        expect(membership).to be_valid
      end
    end

    context 'when last_read_message belongs to another conversation' do
      before do
        membership.last_read_message = other_message
      end

      it 'rejects the last_read_message' do
        expect(membership).not_to be_valid
      end
    end
  end
end
