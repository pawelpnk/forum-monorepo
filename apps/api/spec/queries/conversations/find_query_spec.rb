RSpec.describe Conversations::FindQuery do
  describe '#call' do
    subject(:result) { query.call }

    let(:user) { create(:user) }
    let(:query_user) { user }
    let(:other_user) { create(:user) }
    let(:non_member) { create(:user) }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:last_message) { create(:message, conversation: conversation, user: other_user) }
    let(:conversation_id) { conversation.id }
    let(:query) { described_class.new(user: query_user, id: conversation_id) }

    before do
      conversation.update!(last_message: last_message)
    end

    context 'when user is a member' do
      it 'returns conversation belonging to user' do
        expect(result).to eq(conversation)
      end

      it 'preloads created_by, users, and last_message user' do
        expect(result.association(:created_by)).to be_loaded
        expect(result.association(:users)).to be_loaded
        expect(result.association(:last_message)).to be_loaded
        expect(result.last_message.association(:user)).to be_loaded
      end
    end

    context 'when user is not a member' do
      let(:query_user) { non_member }

      it 'raises ActiveRecord::RecordNotFound' do
        expect { result }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end
  end
end
