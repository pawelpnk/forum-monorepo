RSpec.describe Conversations::FindWithMembershipsQuery do
  describe '#call' do
    subject(:result) { query.call }

    let(:user) { create(:user) }
    let(:query_user) { user }
    let(:other_user) { create(:user) }
    let(:non_member) { create(:user) }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:conversation_id) { conversation.id }
    let(:query) { described_class.new(user: query_user, id: conversation_id) }

    context 'when user is a member' do
      it 'returns conversation for member' do
        expect(result).to eq(conversation)
      end

      it 'scopes through user conversations' do
        expect(user.conversations).to include(result)
        expect(non_member.conversations).not_to include(result)
      end

      it 'preloads memberships and users' do
        expect(result.association(:conversation_memberships)).to be_loaded
        expect(result.conversation_memberships.first.association(:user)).to be_loaded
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
