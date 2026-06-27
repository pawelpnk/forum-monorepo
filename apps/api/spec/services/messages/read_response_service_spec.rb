RSpec.describe Messages::ReadResponseService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        current_user: current_user,
        conversation_id: conversation_id,
        message_id: message_id
      ).call
    end

    let(:current_user) { create(:user) }
    let(:conversation_id) { '10' }
    let(:message_id) { '20' }
    let(:conversation) { instance_double(Conversation) }
    let(:last_read_at) { Time.current }
    let(:membership) do
      instance_double(
        ConversationMembership,
        last_read_message_id: message_id,
        last_read_at: last_read_at
      )
    end
    let(:conversation_query) { instance_double(Conversations::FindWithMembershipsQuery, call: conversation) }
    let(:mark_read_service) { instance_double(Messaging::MarkReadService, call: membership) }

    before do
      allow(Conversations::FindWithMembershipsQuery).to receive(:new).and_return(conversation_query)
      allow(Messaging::MarkReadService).to receive(:new).and_return(mark_read_service)
      allow(MessageBlueprint).to receive(:render_as_hash)
    end

    it 'finds conversation with current user and conversation id' do
      call_service

      expect(Conversations::FindWithMembershipsQuery).to have_received(:new).with(
        user: current_user,
        id: conversation_id
      )
      expect(conversation_query).to have_received(:call)
    end

    it 'calls mark read service with current user, conversation, and message id' do
      call_service

      expect(Messaging::MarkReadService).to have_received(:new).with(
        current_user: current_user,
        conversation: conversation,
        message_id: message_id
      )
      expect(mark_read_service).to have_received(:call)
    end

    it 'returns direct response payload' do
      expect(call_service).to eq(
        last_read_message_id: message_id,
        last_read_at: last_read_at
      )
    end

    it 'does not call MessageBlueprint' do
      call_service

      expect(MessageBlueprint).not_to have_received(:render_as_hash)
    end
  end
end
