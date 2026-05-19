RSpec.describe Message, type: :model do
  let(:conversation) { create(:conversation) }
  let(:member) { conversation.users.first }
  let(:non_member) { create(:user) }

  it 'belongs to a conversation and user' do
    message = create(:message, conversation: conversation, user: member)

    expect(message.conversation).to eq(conversation)
    expect(message.user).to eq(member)
  end

  it 'requires body' do
    message = build(:message, conversation: conversation, user: member, body: '')

    expect(message).not_to be_valid
  end

  it 'limits body length' do
    message = build(:message, conversation: conversation, user: member, body: 'a' * 5_001)

    expect(message).not_to be_valid
  end

  it 'requires sender to be a conversation member' do
    message = build(:message, conversation: conversation, user: non_member)

    expect(message).not_to be_valid
    expect(message.errors[:user]).to include('must be a member of the conversation')
  end
end
