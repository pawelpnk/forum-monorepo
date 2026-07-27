RSpec.describe Messaging::SelectedUsersPresenceValidator do
  describe '#call' do
    subject(:call_validator) do
      described_class.new(
        selected_users: selected_users,
        selected_user_ids: selected_user_ids
      ).call
    end

    let(:first_user) { create(:user) }
    let(:second_user) { create(:user) }
    let(:selected_users) { [ first_user, second_user ] }
    let(:selected_user_ids) { [ first_user.id, second_user.id ] }

    it 'does not raise when selected_users size matches selected_user_ids size' do
      expect { call_validator }.not_to raise_error
    end

    context 'when selected_users size is lower than selected_user_ids size' do
      let(:selected_users) { [ first_user ] }

      it 'raises record not found' do
        expect { call_validator }.to raise_error(ActiveRecord::RecordNotFound, 'User not found')
      end
    end
  end
end
