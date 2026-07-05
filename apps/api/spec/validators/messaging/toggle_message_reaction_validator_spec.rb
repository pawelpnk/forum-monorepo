RSpec.describe Messaging::ToggleMessageReactionValidator do
  describe '#call' do
    subject(:call_validator) do
      described_class.new(
        current_user: current_user,
        message: message
      ).call
    end

    let(:author) { create(:user) }
    let(:reactor) { create(:user) }
    let(:current_user) { reactor }
    let(:conversation) { create(:conversation, participant_users: [ author, reactor ]) }
    let(:saved_message) { create(:message, conversation: conversation, user: author) }
    let(:message) { Message.find(saved_message.id) }

    it 'does not raise when current_user is not the message author' do
      expect { call_validator }.not_to raise_error
    end

    it 'does not require the message user association to be loaded' do
      expect(message.association(:user)).not_to be_loaded

      expect { call_validator }.not_to raise_error
      expect(message.association(:user)).not_to be_loaded
    end

    context 'when current_user is the message author' do
      let(:current_user) { author }

      it 'raises a forbidden error' do
        expect { call_validator }.to raise_error(
          ForbiddenError,
          'You cannot react to your own message'
        )
      end
    end
  end
end
