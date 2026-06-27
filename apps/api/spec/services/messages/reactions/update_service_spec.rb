RSpec.describe Messages::Reactions::UpdateService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        current_user: current_user,
        conversation_id: conversation_id,
        message_id: message_id,
        kind: kind
      ).call
    end

    let(:current_user) { create(:user) }
    let(:conversation_id) { '10' }
    let(:message_id) { '20' }
    let(:kind) { 'heart' }
    let(:message) { instance_double(Message) }
    let(:updated_message) { instance_double(Message) }
    let(:find_query) { instance_double(Messages::FindForConversationQuery, call: message) }
    let(:toggle_reaction_service) { instance_double(Messaging::ToggleMessageReactionService, call: updated_message) }

    before do
      allow(Messages::FindForConversationQuery).to receive(:new).and_return(find_query)
      allow(Messaging::ToggleMessageReactionService).to receive(:new).and_return(toggle_reaction_service)
    end

    it 'calls the message finder with current user, conversation id, and message id' do
      call_service

      expect(Messages::FindForConversationQuery).to have_received(:new).with(
        user: current_user,
        conversation_id: conversation_id,
        message_id: message_id
      )
      expect(find_query).to have_received(:call)
    end

    it 'calls the toggle message reaction service with current user, found message, and kind' do
      call_service

      expect(Messaging::ToggleMessageReactionService).to have_received(:new).with(
        current_user: current_user,
        message: message,
        kind: kind
      )
      expect(toggle_reaction_service).to have_received(:call)
    end

    it 'returns updated message' do
      expect(call_service).to eq(updated_message)
    end
  end
end
