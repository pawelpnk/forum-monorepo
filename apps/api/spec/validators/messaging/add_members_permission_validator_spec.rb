RSpec.describe Messaging::AddMembersPermissionValidator do
  describe '#call' do
    subject(:call_validator) do
      described_class.new(
        current_user: current_user,
        conversation: conversation
      ).call
    end

    let(:creator) { create(:user) }
    let(:member) { create(:user) }
    let(:current_user) { creator }
    let(:conversation) { create(:conversation, :room, created_by: creator, participant_users: [ creator, member ]) }

    it 'does not raise for a room conversation created by current_user' do
      expect { call_validator }.not_to raise_error
    end

    context 'with a direct conversation' do
      let(:conversation) { create(:conversation, created_by: creator, participant_users: [ creator, member ]) }

      it 'raises a forbidden error' do
        expect { call_validator }.to raise_error(
          ForbiddenError,
          'You cannot add members to a direct conversation'
        )
      end
    end

    context 'with a room conversation created by another user' do
      let(:current_user) { member }

      it 'raises a forbidden error' do
        expect { call_validator }.to raise_error(
          ForbiddenError,
          'Only the room creator can add members'
        )
      end
    end
  end
end
