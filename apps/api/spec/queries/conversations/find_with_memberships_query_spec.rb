RSpec.describe Conversations::FindWithMembershipsQuery do
  describe '#call' do
    subject(:result) { described_class.new(user: user, id: conversation_id).call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:non_member) { create(:user) }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:conversation_id) { conversation.id }

    it 'returns conversation for member' do
      expect(result).to eq(conversation)
    end

    it 'raises ActiveRecord::RecordNotFound for non-member' do
      expect {
        described_class.new(user: non_member, id: conversation.id).call
      }.to raise_error(ActiveRecord::RecordNotFound)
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
end
