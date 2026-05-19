RSpec.describe Messages::FindQuery do
  describe '#call' do
    subject(:result) { described_class.new(conversation: conversation, id: message_id).call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:other_conversation) { create(:conversation, created_by: user, participant_users: [ user, create(:user) ]) }
    let(:message) { create(:message, conversation: conversation, user: user) }
    let(:other_message) { create(:message, conversation: other_conversation, user: user) }
    let(:message_id) { message.id }

    it 'returns message in conversation' do
      expect(result).to eq(message)
    end

    it 'raises ActiveRecord::RecordNotFound for message from another conversation' do
      expect {
        described_class.new(conversation: conversation, id: other_message.id).call
      }.to raise_error(ActiveRecord::RecordNotFound)
    end
  end
end
