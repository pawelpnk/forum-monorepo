RSpec.describe MessageReaction, type: :model do
  let(:conversation) { create(:conversation) }
  let(:message) { create(:message, conversation: conversation, user: conversation.users.first) }
  let(:member) { conversation.users.second }
  let(:non_member) { create(:user) }

  it 'supports heart kind' do
    expect(build(:message_reaction, message: message, user: member, kind: 'heart')).to be_heart
  end

  it 'allows one heart per user per message' do
    create(:message_reaction, message: message, user: member, kind: 'heart')
    duplicate = build(:message_reaction, message: message, user: member, kind: 'heart')

    expect(duplicate).not_to be_valid
  end

  it 'requires reactor to be a conversation member' do
    reaction = build(:message_reaction, message: message, user: non_member, kind: 'heart')

    expect(reaction).not_to be_valid
    expect(reaction.errors[:user]).to include('must be a member of the conversation')
  end
end
