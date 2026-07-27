RSpec.describe Messaging::MarkReadService do
  describe '#call' do
    subject(:call_service) { service.call }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:current_user) { user }
    let(:conversation) { create(:conversation, created_by: user, participant_users: [ user, other_user ]) }
    let(:message) { create(:message, conversation: conversation, user: other_user) }
    let(:message_id) { message.id }
    let(:membership) { conversation.conversation_memberships.find_by!(user: user) }
    let(:service) do
      described_class.new(current_user: current_user, conversation: conversation, message_id: message_id)
    end

    before do
      allow(Messaging::Broadcaster).to receive(:message_read)
      allow(Messaging::Broadcaster).to receive(:conversation_updated)
    end

    context 'when there is no previous read message' do
      it 'finds message in conversation' do
        result = call_service

        expect(result.last_read_message).to eq(message)
      end

      it 'updates last_read_message and last_read_at' do
        call_service

        expect(membership.reload.last_read_message).to eq(message)
        expect(membership.last_read_at).to be_present
      end

      it 'broadcasts message_read' do
        call_service

        expect(Messaging::Broadcaster).to have_received(:message_read).with(conversation, current_user, message.id)
      end

      it 'broadcasts conversation_updated' do
        call_service

        expect(Messaging::Broadcaster).to have_received(:conversation_updated).with(conversation)
      end

      it 'returns membership' do
        expect(call_service).to eq(membership)
      end
    end

    context 'when message id is higher than the previous read message id' do
      let(:previous_message) { create(:message, conversation: conversation, user: other_user) }
      let(:previous_read_at) { 1.hour.ago }

      before do
        previous_message
        membership.update!(last_read_message: previous_message, last_read_at: previous_read_at)
      end

      it 'advances last_read_message' do
        call_service

        expect(membership.reload.last_read_message).to eq(message)
      end

      it 'broadcasts conversation_updated' do
        call_service

        expect(Messaging::Broadcaster).to have_received(:conversation_updated).with(conversation)
      end
    end

    context 'when message id is older than the previous read message id' do
      let(:older_message) { create(:message, conversation: conversation, user: other_user) }
      let(:newer_message) do
        older_message
        create(:message, conversation: conversation, user: other_user)
      end
      let(:message) { older_message }
      let(:previous_read_at) { 1.hour.ago }

      before do
        newer_message
        membership.update!(last_read_message: newer_message, last_read_at: previous_read_at)
      end

      it 'does not move last_read_message backwards' do
        call_service

        expect(membership.reload.last_read_message).to eq(newer_message)
      end

      it 'still updates last_read_at' do
        call_service

        expect(membership.reload.last_read_at).to be > previous_read_at
      end

      it 'broadcasts message_read' do
        call_service

        expect(Messaging::Broadcaster).to have_received(:message_read).with(conversation, current_user, newer_message.id)
      end

      it 'does not broadcast conversation_updated' do
        call_service

        expect(Messaging::Broadcaster).not_to have_received(:conversation_updated)
      end
    end

    context 'when message is not in conversation' do
      let(:other_conversation) { create(:conversation) }
      let(:other_message) { create(:message, conversation: other_conversation) }
      let(:message_id) { other_message.id }

      it 'raises ActiveRecord::RecordNotFound' do
        expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end

    context 'when current_user has no membership' do
      let(:current_user) { create(:user) }

      it 'raises ActiveRecord::RecordNotFound' do
        expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end

    context 'when current_user has no membership and message id is missing' do
      let(:current_user) { create(:user) }
      let(:message_id) { 999_999 }

      it 'raises from membership lookup before message lookup' do
        expect { call_service }.to raise_error(ActiveRecord::RecordNotFound, /ConversationMembership/)
      end
    end
  end
end
