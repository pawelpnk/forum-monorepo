RSpec.describe ConversationChannel, type: :channel do
  let(:user) { create(:user) }
  let(:other_user) { create(:user) }
  let(:non_member) { create(:user) }
  let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }

  it 'allows members to subscribe' do
    stub_connection current_user: user

    subscribe(conversation_id: conversation.id)

    expect(subscription).to be_confirmed
    expect(subscription).to have_stream_for(conversation)
  end

  it 'rejects non-members' do
    stub_connection current_user: non_member

    subscribe(conversation_id: conversation.id)

    expect(subscription).to be_rejected
  end
end
