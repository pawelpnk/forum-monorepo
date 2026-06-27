RSpec.describe Messages::CreateService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        current_user: current_user,
        conversation_id: conversation_id,
        body: body,
        images: images
      ).call
    end

    let(:current_user) { create(:user) }
    let(:conversation_id) { '10' }
    let(:body) { 'Hello from request' }
    let(:images) { [ fixture_file_upload('post-image.jpg', 'image/jpeg') ] }
    let(:conversation) { instance_double(Conversation) }
    let(:message) { instance_double(Message) }
    let(:conversation_query) { instance_double(Conversations::FindWithMembershipsQuery, call: conversation) }
    let(:create_message_service) { instance_double(Messaging::CreateMessageService, call: message) }

    before do
      allow(Conversations::FindWithMembershipsQuery).to receive(:new).and_return(conversation_query)
      allow(Messaging::CreateMessageService).to receive(:new).and_return(create_message_service)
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

    it 'calls message creation with current user, conversation, body, and images' do
      call_service

      expect_create_message_service_with_attributes
      expect(create_message_service).to have_received(:call)
    end

    it 'returns created message' do
      expect(call_service).to eq(message)
    end

    it 'does not call MessageBlueprint' do
      call_service

      expect(MessageBlueprint).not_to have_received(:render_as_hash)
    end

    def expect_create_message_service_with_attributes
      expect(Messaging::CreateMessageService).to have_received(:new).with(
        current_user: current_user,
        conversation: conversation,
        body: body,
        images: images
      )
    end
  end
end
