RSpec.describe Messages::IndexPayloadBuilder do
  describe '#call' do
    subject(:build_payload) do
      described_class.new(
        current_user: current_user,
        conversation_id: conversation_id,
        before_id: before_id,
        limit: limit
      ).call
    end

    let(:current_user) { create(:user) }
    let(:conversation_id) { '10' }
    let(:before_id) { '20' }
    let(:limit) { '5' }
    let(:conversation) { instance_double(Conversation) }
    let(:messages) { [ instance_double(Message) ] }
    let(:metadata) { { next_before_id: 1, has_more: true } }
    let(:conversation_query) { instance_double(Conversations::FindWithMembershipsQuery, call: conversation) }
    let(:paginated_query) { instance_double(Messages::PaginatedQuery, call: messages) }
    let(:metadata_builder) { instance_double(Messages::PaginationMetadataBuilder, call: metadata) }

    before do
      allow(Conversations::FindWithMembershipsQuery).to receive(:new).and_return(conversation_query)
      allow(Messages::PaginatedQuery).to receive(:new).and_return(paginated_query)
      allow(Messages::PaginationMetadataBuilder).to receive(:new).and_return(metadata_builder)
      allow(MessageBlueprint).to receive(:render_as_hash)
    end

    it 'finds conversation with current user and conversation id' do
      build_payload

      expect(Conversations::FindWithMembershipsQuery).to have_received(:new).with(
        user: current_user,
        id: conversation_id
      )
      expect(conversation_query).to have_received(:call)
    end

    it 'builds paginated query with conversation, before id, and limit' do
      build_payload

      expect(Messages::PaginatedQuery).to have_received(:new).with(
        conversation: conversation,
        before_id: before_id,
        limit: limit
      )
    end

    it 'loads messages with query call' do
      build_payload

      expect(paginated_query).to have_received(:call)
    end

    it 'builds pagination metadata with conversation and messages' do
      build_payload

      expect(Messages::PaginationMetadataBuilder).to have_received(:new).with(
        conversation: conversation,
        messages: messages
      )
    end

    it 'returns messages and metadata' do
      expect(build_payload).to eq(messages: messages, metadata: metadata)
    end

    it 'does not call MessageBlueprint' do
      build_payload

      expect(MessageBlueprint).not_to have_received(:render_as_hash)
    end
  end
end
