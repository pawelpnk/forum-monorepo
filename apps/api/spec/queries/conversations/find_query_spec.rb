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

      it 'preloads associations used by detail serialization' do
        expect(preloaded_detail_associations).to all(be_loaded)
      end
    end

    context 'when user is not a member' do
      let(:query_user) { non_member }

      it 'raises ActiveRecord::RecordNotFound' do
        expect { result }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end
  end

  def preloaded_detail_associations
    [
      result.association(:created_by),
      result.association(:users),
      result.association(:conversation_memberships),
      result.association(:last_message),
      result.last_message.association(:user),
      result.last_message.association(:images_attachments),
      result.conversation_memberships.first.association(:user),
      result.users.first.association(:avatar_attachment),
      result.last_message.user.association(:avatar_attachment),
      result.conversation_memberships.first.user.association(:avatar_attachment)
    ]
  end
end
