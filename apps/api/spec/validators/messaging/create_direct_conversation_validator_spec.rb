RSpec.describe Messaging::CreateDirectConversationValidator do
  describe '#call' do
    subject(:call_validator) do
      described_class.new(
        current_user: current_user,
        target_user: target_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:target_user) { create(:user) }

    it 'does not raise when current_user and target_user are different users' do
      expect { call_validator }.not_to raise_error
    end

    context 'when current_user and target_user are the same user' do
      let(:target_user) { current_user }

      it 'raises a forbidden error' do
        expect { call_validator }.to raise_error(
          ForbiddenError,
          'You cannot create a direct conversation with yourself'
        )
      end
    end
  end
end
