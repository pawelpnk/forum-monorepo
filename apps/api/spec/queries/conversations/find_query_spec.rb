RSpec.describe Conversations::FindQuery do
  describe '#call' do
    subject(:result) { described_class.new(user: user, id: conversation_id).call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:non_member) { create(:user) }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:last_message) { create(:message, conversation: conversation, user: other_user) }
    let(:conversation_id) { conversation.id }

    before do
      conversation.update!(last_message: last_message)
    end

    it 'returns conversation belonging to user' do
      expect(result).to eq(conversation)
    end

    it 'raises ActiveRecord::RecordNotFound for conversation where user is not a member' do
      expect {
        described_class.new(user: non_member, id: conversation.id).call
      }.to raise_error(ActiveRecord::RecordNotFound)
    end

    it 'preloads created_by, users, and last_message user' do
      expect(result.association(:created_by)).to be_loaded
      expect(result.association(:users)).to be_loaded
      expect(result.association(:last_message)).to be_loaded
      expect(result.last_message.association(:user)).to be_loaded
    end
  end
end
