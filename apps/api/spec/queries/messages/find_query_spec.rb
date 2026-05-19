RSpec.describe Messages::FindQuery do
  describe '#call' do
    subject(:result) { query.call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:other_conversation_member) { create(:user) }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:other_conversation) do
      create(:conversation, created_by: user, participant_users: [ user, other_conversation_member ])
    end
    let(:message) { create(:message, conversation: conversation, user: user) }
    let(:other_message) { create(:message, conversation: other_conversation, user: user) }
    let(:message_id) { message.id }
    let(:query) { described_class.new(conversation: conversation, id: message_id) }

    context 'when message belongs to conversation' do
      it 'returns message in conversation' do
        expect(result).to eq(message)
      end
    end

    context 'when message belongs to another conversation' do
      let(:message_id) { other_message.id }

      it 'raises ActiveRecord::RecordNotFound' do
        expect { result }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end
  end
end
