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
      let(:conversation_with_no_members) { described_class.new(kind: 'direct', created_by: creator) }
      let(:conversation_with_too_many_members) do
        build(:conversation, created_by: creator, participant_users: [ creator, second_user, third_user ])
      end

      it 'rejects conversations without memberships' do
        expect(conversation_with_no_members).not_to be_valid
        expect(conversation_with_no_members.errors[:conversation_memberships]).to include(
          'must include exactly 2 members for direct conversations'
        )
      end

      it 'requires exactly two members' do
        expect(conversation_with_too_many_members).not_to be_valid
        expect(conversation_with_too_many_members.errors[:conversation_memberships]).to include(
          'must include exactly 2 members for direct conversations'
        )
      end
    end

    context 'with a room conversation' do
      let(:extra_users) { create_list(:user, 10) }
      let(:conversation_with_no_members) { described_class.new(kind: 'room', created_by: creator) }
      let(:conversation_with_one_member) do
        described_class.new(kind: 'room', created_by: creator).tap do |conversation|
          conversation.conversation_memberships.build(user: creator)
        end
      end
      let(:conversation_with_too_many_members) do
        build(:conversation, :room, created_by: creator, participant_users: [ creator ] + extra_users)
      end

      it 'rejects conversations without memberships' do
        expect(conversation_with_no_members).not_to be_valid
        expect(conversation_with_no_members.errors[:conversation_memberships]).to include(
          'must include 2 to 10 members for room conversations'
        )
      end

      it 'requires at least two members' do
        expect(conversation_with_one_member).not_to be_valid
        expect(conversation_with_one_member.errors[:conversation_memberships]).to include(
          'must include 2 to 10 members for room conversations'
        )
      end

      it 'allows at most ten members' do
        expect(conversation_with_too_many_members).not_to be_valid
        expect(conversation_with_too_many_members.errors[:conversation_memberships]).to include(
          'must include 2 to 10 members for room conversations'
        )
      end
    end

    context 'with duplicate built memberships' do
      let(:conversation) do
        described_class.new(kind: 'room', created_by: creator).tap do |room|
          room.conversation_memberships.build(user: creator)
          room.conversation_memberships.build(user: creator)
          room.conversation_memberships.build(user: second_user)
        end
      end

      it 'rejects duplicate users' do
        expect(conversation).not_to be_valid
        expect(conversation.errors[:conversation_memberships]).to include('cannot include duplicate users')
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
