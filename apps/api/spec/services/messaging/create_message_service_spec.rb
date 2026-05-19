RSpec.describe Messaging::CreateMessageService do
  describe '#call' do
    subject(:call_service) { service.call }

    let(:creator) { create(:user) }
    let(:current_user) { creator }
    let(:recipient) { create(:user) }
    let(:conversation) { create(:conversation, created_by: creator, participant_users: [ creator, recipient ]) }
    let(:body) { 'Hello from service' }
    let(:notifier) { instance_double(Messaging::NotifyInactiveRecipientsService, call: nil) }
    let(:service) do
      described_class.new(current_user: current_user, conversation: conversation, body: body)
    end

    before do
      allow(Messaging::Broadcaster).to receive(:message_created)
      allow(Messaging::Broadcaster).to receive(:conversation_updated)
      allow(Messaging::NotifyInactiveRecipientsService).to receive(:new).and_return(notifier)
    end

    context 'when sender is a conversation member' do
      it 'creates a message' do
        expect { call_service }.to change(Message, :count).by(1)
      end

      it 'updates conversation last_message' do
        message = call_service

        expect(conversation.reload.last_message).to eq(message)
      end

      it 'marks the sender membership as read' do
        message = call_service
        membership = conversation.conversation_memberships.find_by!(user: current_user)

        expect(membership.reload.last_read_message).to eq(message)
      end

      it 'broadcasts the message and conversation update' do
        message = call_service

        expect(Messaging::Broadcaster).to have_received(:message_created).with(message)
        expect(Messaging::Broadcaster).to have_received(:conversation_updated).with(conversation.reload)
      end

      it 'notifies inactive recipients through the messaging notifier' do
        message = call_service

        expect(Messaging::NotifyInactiveRecipientsService).to have_received(:new).with(message: message)
        expect(notifier).to have_received(:call)
      end
    end

    context 'when sender is not a conversation member' do
      let(:current_user) { create(:user) }

      it 'does not create a message' do
        expect { call_service }.to raise_error(ActiveRecord::RecordInvalid)
      end
    end
  end
end
