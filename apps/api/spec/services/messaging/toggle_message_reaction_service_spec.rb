RSpec.describe Messaging::ToggleMessageReactionService do
  describe '#call' do
    subject(:call_service) { service.call }

    let(:author) { create(:user) }
    let(:reactor) { create(:user) }
    let(:current_user) { reactor }
    let(:conversation) { create(:conversation, created_by: author, participant_users: [ author, reactor ]) }
    let(:message) { create(:message, conversation: conversation, user: author) }
    let(:kind) { 'heart' }
    let(:existing_reaction) { create(:message_reaction, message: message, user: reactor, kind: kind) }
    let(:service) do
      described_class.new(current_user: current_user, message: message, kind: kind)
    end

    before do
      allow(Messaging::Broadcaster).to receive(:message_reacted)
    end

    context 'when reaction does not exist' do
      it 'creates a heart reaction' do
        expect { call_service }.to change(MessageReaction, :count).by(1)
      end

      it 'broadcasts the reacted message' do
        call_service

        expect(Messaging::Broadcaster).to have_received(:message_reacted).with(message.reload)
      end
    end

    context 'when reaction already exists' do
      it 'removes the heart reaction' do
        existing_reaction

        expect { call_service }.to change(MessageReaction, :count).by(-1)
      end
    end

    context 'when user reacts to their own message' do
      let(:current_user) { author }

      it 'raises ForbiddenError' do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot react to your own message')
      end

      it 'does not create or destroy reactions' do
        expect { call_service }.to raise_error(ForbiddenError)
        expect(message.message_reactions).to be_empty
      end

      it 'does not broadcast message_reacted' do
        expect { call_service }.to raise_error(ForbiddenError)
        expect(Messaging::Broadcaster).not_to have_received(:message_reacted)
      end
    end

    context 'when reaction kind is unsupported' do
      let(:kind) { 'smile' }

      it 'raises ActiveRecord::StatementInvalid' do
        expect { call_service }.to raise_error(ActiveRecord::StatementInvalid)
      end
    end
  end
end
