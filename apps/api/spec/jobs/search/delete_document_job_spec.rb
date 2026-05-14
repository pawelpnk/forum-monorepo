RSpec.describe Search::DeleteDocumentJob, type: :job do
  describe '#perform' do
    let(:search_client) { instance_double(Search::Client, delete_document: true) }

    before do
      allow(Search::Client).to receive(:new).and_return(search_client)
    end

    it 'calls Search::Client delete_document' do
      described_class.new.perform('forum_post:123')

      expect(search_client).to have_received(:delete_document).with(document_id: 'forum_post:123')
    end

    it 'uses deterministic document_id from searchable records' do
      lounge_reply = create(:lounge_reply)
      document_id = Search::DocumentIdBuilder.new(lounge_reply).call

      described_class.new.perform(document_id)

      expect(search_client).to have_received(:delete_document).with(document_id: "lounge_reply:#{lounge_reply.id}")
    end
  end
end
