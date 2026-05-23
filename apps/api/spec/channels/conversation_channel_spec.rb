RSpec.describe ConversationChannel, type: :channel do
  subject(:perform_subscribe) { subscribe(conversation_id: conversation.id) }

  let(:user) { create(:user) }
  let(:current_user) { user }
  let(:other_user) { create(:user) }
  let(:non_member) { create(:user) }
  let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }

  before do
    stub_connection current_user: current_user
  end

  context 'when user is a member' do
    it 'allows members to subscribe' do
      perform_subscribe

      expect(subscription).to be_confirmed
      expect(subscription).to have_stream_for(conversation)
    end
  end

  context 'when user is not a member' do
    let(:current_user) { non_member }

    it 'rejects non-members' do
      perform_subscribe

      expect(subscription).to be_rejected
    end
  end
end
