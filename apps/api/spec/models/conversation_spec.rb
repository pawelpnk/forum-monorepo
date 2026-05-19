RSpec.describe Conversation, type: :model do
  let(:creator) { create(:user) }
  let(:second_user) { create(:user) }
  let(:third_user) { create(:user) }

  it 'supports direct and room kinds' do
    expect(build(:conversation, kind: 'direct')).to be_direct
    expect(build(:conversation, :room, kind: 'room')).to be_room
  end

  it 'belongs to a creator' do
    conversation = create(:conversation, created_by: creator, participant_users: [ creator, second_user ])

    expect(conversation.created_by).to eq(creator)
  end

  it 'has conversation memberships and users' do
    conversation = create(:conversation, created_by: creator, participant_users: [ creator, second_user ])

    expect(conversation.conversation_memberships.count).to eq(2)
    expect(conversation.users).to contain_exactly(creator, second_user)
  end

  it 'requires direct conversations to have exactly two members' do
    conversation = build(:conversation, created_by: creator, participant_users: [ creator, second_user, third_user ])

    expect(conversation).not_to be_valid
    expect(conversation.errors[:conversation_memberships]).to include('must include exactly 2 members for direct conversations')
  end

  it 'requires room conversations to have at most ten members' do
    users = [ creator ] + create_list(:user, 10)
    conversation = build(:conversation, :room, created_by: creator, participant_users: users)

    expect(conversation).not_to be_valid
    expect(conversation.errors[:conversation_memberships]).to include('must include 2 to 10 members for room conversations')
  end

  it 'knows whether a user can add members' do
    conversation = create(:conversation, :room, created_by: creator, participant_users: [ creator, second_user ])

    expect(conversation.can_add_members?(creator)).to be(true)
    expect(conversation.can_add_members?(second_user)).to be(false)
  end
end
