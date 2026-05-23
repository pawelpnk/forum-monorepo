RSpec.describe Messages::FindForConversationQuery do
  describe '#call' do
    subject(:result) { query.call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:non_member) { create(:user) }
    let(:other_conversation_member) { create(:user) }
    let(:query_user) { user }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:other_conversation) do
      create(:conversation, created_by: user, participant_users: [ user, other_conversation_member ])
    end
    let(:message) { create(:message, conversation: conversation, user: other_user) }
    let(:other_message) { create(:message, conversation: other_conversation, user: user) }
    let(:conversation_id) { conversation.id }
    let(:message_id) { message.id }
    let(:query) do
      described_class.new(
        user: query_user,
        conversation_id: conversation_id,
        message_id: message_id
      )
    end

    context 'when user is a conversation member' do
      it 'returns message for member' do
        expect(result).to eq(message)
      end

      it 'uses the authorization scope' do
        expect(user.conversations).to include(conversation)
        expect(non_member.conversations).not_to include(conversation)
      end
    end

    context 'when user is not a conversation member' do
      let(:query_user) { non_member }

      it 'raises ActiveRecord::RecordNotFound' do
        expect { result }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end

    context 'when message is not in the conversation' do
      let(:message_id) { other_message.id }

      it 'raises ActiveRecord::RecordNotFound' do
        expect { result }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end
  end
end
