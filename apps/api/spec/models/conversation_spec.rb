RSpec.describe Conversation, type: :model do
  let(:creator) { create(:user) }
  let(:second_user) { create(:user) }
  let(:third_user) { create(:user) }

  describe 'kind' do
    let(:direct_conversation) { build(:conversation, kind: 'direct') }
    let(:room_conversation) { build(:conversation, :room, kind: 'room') }

    it 'supports direct and room kinds' do
      expect(direct_conversation).to be_direct
      expect(room_conversation).to be_room
    end
  end

  describe 'associations' do
    let(:conversation) { create(:conversation, created_by: creator, participant_users: [ creator, second_user ]) }

    it 'belongs to a creator' do
      expect(conversation.created_by).to eq(creator)
    end

    it 'has conversation memberships and users' do
      expect(conversation.conversation_memberships.count).to eq(2)
      expect(conversation.users).to contain_exactly(creator, second_user)
    end
  end

  describe 'member count validations' do
    context 'with a direct conversation' do
      let(:conversation) do
        build(:conversation, created_by: creator, participant_users: [ creator, second_user, third_user ])
      end

      it 'requires exactly two members' do
        expect(conversation).not_to be_valid
        expect(conversation.errors[:conversation_memberships]).to include(
          'must include exactly 2 members for direct conversations'
        )
      end
    end

    context 'with a room conversation' do
      let(:extra_users) { create_list(:user, 10) }
      let(:conversation) do
        build(:conversation, :room, created_by: creator, participant_users: [ creator ] + extra_users)
      end

      it 'allows at most ten members' do
        expect(conversation).not_to be_valid
        expect(conversation.errors[:conversation_memberships]).to include(
          'must include 2 to 10 members for room conversations'
        )
      end
    end
  end

  describe '#can_add_members?' do
    let(:conversation) { create(:conversation, :room, created_by: creator, participant_users: [ creator, second_user ]) }

    it 'allows only the room creator to add members' do
      expect(conversation.can_add_members?(creator)).to be(true)
      expect(conversation.can_add_members?(second_user)).to be(false)
    end
  end
end
