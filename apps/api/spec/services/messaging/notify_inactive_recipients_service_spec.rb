RSpec.describe Messaging::NotifyInactiveRecipientsService do
  describe '#call' do
    subject(:call_service) { service.call }

    let(:sender) { create(:user, username: 'sender') }
    let(:recipient) { create(:user) }
    let(:active_recipient) { create(:user) }
    let(:conversation) do
      create(:conversation, :room, created_by: sender, participant_users: [ sender, recipient, active_recipient ])
    end
    let(:message) { create(:message, conversation: conversation, user: sender) }
    let(:recipient_membership) { conversation.conversation_memberships.find_by!(user: recipient) }
    let(:active_membership) { conversation.conversation_memberships.find_by!(user: active_recipient) }
    let(:service) { described_class.new(message: message) }
    let(:expected_metadata) do
      {
        'conversation_id' => conversation.id,
        'message_id' => message.id,
        'actor_username' => 'sender',
        'target_type' => 'conversation'
      }
    end

    before do
      allow(Notifications::Publisher).to receive(:publish_created)
    end

    context 'when recipients are inactive' do
      it 'creates notifications for recipients but not the sender' do
        expect { call_service }.to change(Notification, :count).by(2)
        expect(Notification.where(recipient: sender)).to be_empty
      end

      it 'stores message metadata' do
        call_service

        notification = Notification.find_by!(recipient: recipient)
        expect(notification.metadata).to include(expected_metadata)
      end

      it 'publishes created notifications' do
        call_service

        expect(Notifications::Publisher).to have_received(:publish_created).twice
      end
    end

    context 'when recipient read the message already' do
      before do
        recipient_membership.update!(last_read_message: message, last_read_at: Time.current)
      end

      it 'does not create a notification for that recipient' do
        call_service

        expect(Notification.where(recipient: recipient)).to be_empty
      end
    end

    context 'when recipient was recently active' do
      before do
        active_membership.update!(last_read_at: Time.current)
      end

      it 'does not create a notification for that recipient' do
        call_service

        expect(Notification.where(recipient: active_recipient)).to be_empty
      end
    end

    context 'when notification already exists' do
      let(:existing_notification) do
        create(:notification, :message, recipient: recipient, actor: sender, notifiable: message)
      end

      it 'does not duplicate the notification' do
        existing_notification

        expect { call_service }.to change(Notification, :count).by(1)
      end
    end
  end
end
