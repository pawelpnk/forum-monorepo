RSpec.describe Messaging::MarkReadService do
  describe '#call' do
    subject(:call_service) { service.call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:current_user) { user }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:message) { create(:message, conversation: conversation, user: other_user) }
    let(:message_id) { message.id }
    let(:membership) { conversation.conversation_memberships.find_by!(user: current_user) }
    let(:service) do
      described_class.new(current_user: current_user, conversation: conversation, message_id: message_id)
    end

    before do
      allow(Messaging::Broadcaster).to receive(:message_read)
      allow(Messaging::Broadcaster).to receive(:conversation_updated)
    end

    context 'when message is newer than the current read marker' do
      it 'updates the current membership read marker' do
        call_service

        expect(membership.reload.last_read_message).to eq(message)
      end

      it 'broadcasts read and conversation updates' do
        call_service

        expect(Messaging::Broadcaster).to have_received(:message_read).with(conversation, current_user, message.id)
        expect(Messaging::Broadcaster).to have_received(:conversation_updated).with(conversation)
      end
    end

    context 'when membership already read a newer message' do
      let(:newer_message) { create(:message, conversation: conversation, user: other_user) }

      before do
        message
        membership.update!(last_read_message: newer_message, last_read_at: 1.hour.ago)
      end

      it 'does not move the read marker backwards' do
        call_service

        expect(membership.reload.last_read_message).to eq(newer_message)
      end

      it 'does not broadcast a conversation update' do
        call_service

        expect(Messaging::Broadcaster).not_to have_received(:conversation_updated)
      end
    end

    context 'when requester is not a member' do
      let(:current_user) { create(:user) }

      it 'raises ActiveRecord::RecordNotFound' do
        expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end
  end
end
