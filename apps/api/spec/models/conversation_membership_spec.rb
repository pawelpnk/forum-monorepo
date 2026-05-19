RSpec.describe ConversationMembership, type: :model do
  let(:conversation) { create(:conversation) }
  let(:user) { conversation.users.first }
  let(:message) { create(:message, conversation: conversation, user: user) }
  let(:other_conversation) { create(:conversation) }
  let(:other_message) { create(:message, conversation: other_conversation) }

  it 'belongs to a conversation and user' do
    membership = conversation.conversation_memberships.find_by!(user: user)

    expect(membership.conversation).to eq(conversation)
    expect(membership.user).to eq(user)
  end

  it 'validates one membership per user per conversation' do
    duplicate = build(:conversation_membership, conversation: conversation, user: user)

    expect(duplicate).not_to be_valid
  end

  it 'allows last_read_message from the same conversation' do
    membership = conversation.conversation_memberships.find_by!(user: user)
    membership.last_read_message = message

    expect(membership).to be_valid
  end

  it 'rejects last_read_message from another conversation' do
    membership = conversation.conversation_memberships.find_by!(user: user)
    membership.last_read_message = other_message

    expect(membership).not_to be_valid
  end
end
