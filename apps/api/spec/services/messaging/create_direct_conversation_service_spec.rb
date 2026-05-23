RSpec.describe Messaging::CreateDirectConversationService do
  describe '#call' do
    subject(:call_service) { service.call }

    let(:current_user) { create(:user) }
    let(:target_user) { create(:user) }
    let(:target_user_id) { target_user.id }
    let(:service) { described_class.new(current_user: current_user, target_user_id: target_user_id) }

    context 'when no direct conversation exists' do
      it 'creates a direct conversation' do
        expect { call_service }.to change(Conversation.direct, :count).by(1)
      end

      it 'adds both users as members' do
        conversation = call_service

        expect(conversation.users).to contain_exactly(current_user, target_user)
      end
    end

    context 'when a direct conversation already exists' do
      let(:existing_conversation) do
        create(:conversation, created_by: current_user, participant_users: [ current_user, target_user ])
      end

      it 'returns the existing conversation without duplicating' do
        existing_conversation
        result = nil

        expect { result = call_service }.not_to change(Conversation, :count)
        expect(result).to eq(existing_conversation)
      end
    end

    context 'when target is the current user' do
      let(:target_user_id) { current_user.id }

      it 'prevents direct conversations with self' do
        expect { call_service }.to raise_error(
          ForbiddenError,
          'You cannot create a direct conversation with yourself'
        )
      end
    end
  end
end
