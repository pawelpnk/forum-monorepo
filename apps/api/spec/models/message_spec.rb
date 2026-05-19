RSpec.describe Message, type: :model do
  let(:conversation) { create(:conversation) }
  let(:member) { conversation.users.first }
  let(:non_member) { create(:user) }

  describe 'associations' do
    let(:message) { create(:message, conversation: conversation, user: member) }

    it 'belongs to a conversation and user' do
      expect(message.conversation).to eq(conversation)
      expect(message.user).to eq(member)
    end
  end

  describe 'validations' do
    context 'without a body' do
      let(:message) { build(:message, conversation: conversation, user: member, body: '') }

      it 'requires body' do
        expect(message).not_to be_valid
      end
    end

    context 'with a body longer than the maximum' do
      let(:message) { build(:message, conversation: conversation, user: member, body: 'a' * 5_001) }

      it 'limits body length' do
        expect(message).not_to be_valid
      end
    end

    context 'when sender is not a conversation member' do
      let(:message) { build(:message, conversation: conversation, user: non_member) }

      it 'requires sender to be a conversation member' do
        expect(message).not_to be_valid
        expect(message.errors[:user]).to include('must be a member of the conversation')
      end
    end
  end
end
