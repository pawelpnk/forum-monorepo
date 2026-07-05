RSpec.describe Messaging::AddMembersSelectionValidator do
  describe '#call' do
    subject(:call_validator) do
      described_class.new(
        conversation: conversation,
        selected_users: selected_users
      ).call
    end

    let(:creator) { create(:user) }
    let(:member) { create(:user) }
    let(:new_member) { create(:user) }
    let(:selected_users) { [ new_member ] }
    let(:conversation) { create(:conversation, :room, created_by: creator, participant_users: [ creator, member ]) }

    it 'does not raise when selected users are not members and fit the room limit' do
      expect { call_validator }.not_to raise_error
    end

    context 'when a selected user is already a member' do
      let(:selected_users) { [ member ] }

      it 'raises a forbidden error' do
        expect { call_validator }.to raise_error(
          ForbiddenError,
          'User is already a member of this conversation'
        )
      end
    end

    context 'when selected users would exceed the room member limit' do
      let(:existing_users) { create_list(:user, 8) }
      let(:conversation) do
        create(:conversation, :room, created_by: creator, participant_users: [ creator, member ] + existing_users)
      end

      it 'raises a forbidden error' do
        expect { call_validator }.to raise_error(
          ForbiddenError,
          'Room conversations can have at most 10 members'
        )
      end
    end
  end
end
