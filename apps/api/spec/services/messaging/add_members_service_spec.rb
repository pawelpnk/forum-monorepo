RSpec.describe Messaging::AddMembersService do
  describe '#call' do
    subject(:call_service) { service.call }

    let(:creator) { create(:user) }
    let(:member) { create(:user) }
    let(:new_member) { create(:user) }
    let(:current_user) { creator }
    let(:conversation) { room }
    let(:room) { create(:conversation, :room, created_by: creator, participant_users: [ creator, member ]) }
    let(:direct_conversation) { create(:conversation, created_by: creator, participant_users: [ creator, member ]) }
    let(:user_ids) { [ new_member.id ] }
    let(:service) do
      described_class.new(current_user: current_user, conversation: conversation, user_ids: user_ids)
    end

    before do
      allow(Messaging::Broadcaster).to receive(:conversation_updated)
    end

    context 'when requester is the room creator' do
      it 'adds selected members' do
        conversation

        expect { call_service }.to change(ConversationMembership, :count).by(1)
      end

      it 'broadcasts the updated conversation' do
        call_service

        expect(Messaging::Broadcaster).to have_received(:conversation_updated).with(conversation)
      end
    end

    context 'when requester is not the room creator' do
      let(:current_user) { member }

      it 'raises ForbiddenError' do
        expect { call_service }.to raise_error(ForbiddenError, 'Only the room creator can add members')
      end
    end

    context 'with a direct conversation' do
      let(:conversation) { direct_conversation }

      it 'prevents adding members' do
        expect { call_service }.to raise_error(
          ForbiddenError,
          'You cannot add members to a direct conversation'
        )
      end
    end

    context 'when selected user is already a member' do
      let(:user_ids) { [ member.id ] }

      it 'prevents duplicate members' do
        expect { call_service }.to raise_error(
          ForbiddenError,
          'User is already a member of this conversation'
        )
      end
    end

    context 'when room member limit would be exceeded' do
      let(:existing_users) { create_list(:user, 8) }
      let(:conversation) do
        create(:conversation, :room, created_by: creator, participant_users: [ creator, member ] + existing_users)
      end

      it 'prevents adding members above the limit' do
        expect { call_service }.to raise_error(
          ForbiddenError,
          'Room conversations can have at most 10 members'
        )
      end
    end

    context 'when selected user does not exist' do
      let(:user_ids) { [ 999_999 ] }

      it 'raises ActiveRecord::RecordNotFound' do
        expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end
  end
end
