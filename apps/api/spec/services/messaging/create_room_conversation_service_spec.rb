RSpec.describe Messaging::CreateRoomConversationService do
  describe '#call' do
    subject(:call_service) { service.call }

    let(:current_user) { create(:user) }
    let(:selected_user) { create(:user) }
    let(:second_selected_user) { create(:user) }
    let(:title) { 'Launch room' }
    let(:user_ids) { [ selected_user.id, second_selected_user.id ] }
    let(:service) do
      described_class.new(current_user: current_user, title: title, user_ids: user_ids)
    end

    context 'with valid room params' do
      it 'creates a room conversation' do
        expect { call_service }.to change(Conversation.room, :count).by(1)
      end

      it 'adds the creator and selected users' do
        conversation = call_service

        expect(conversation.users).to contain_exactly(current_user, selected_user, second_selected_user)
      end
    end

    context 'when current user is included in selected ids' do
      let(:user_ids) { [ current_user.id, selected_user.id ] }

      it 'does not duplicate the creator membership' do
        conversation = call_service

        expect(conversation.users).to contain_exactly(current_user, selected_user)
      end
    end

    context 'when a selected user does not exist' do
      let(:user_ids) { [ selected_user.id, 999_999 ] }

      it 'raises ActiveRecord::RecordNotFound' do
        expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end

    context 'when room member limit is exceeded' do
      let(:selected_users) { create_list(:user, 10) }
      let(:user_ids) { selected_users.map(&:id) }

      it 'does not create an invalid room' do
        expect { call_service }.to raise_error(ActiveRecord::RecordInvalid)
      end
    end
  end
end
