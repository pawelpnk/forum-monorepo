RSpec.describe Search::DeleteDocumentJob, type: :job do
  describe '#perform' do
    let(:search_client) { instance_double(Search::ElasticsearchAdapter, delete_document: true) }
    let(:lounge_reply) { create(:lounge_reply) }
    let(:document_id) { Search::DocumentIdBuilder.new(lounge_reply).call }

    before do
      allow(Search::ElasticsearchAdapter).to receive(:new).and_return(search_client)
    end

    it 'calls the Elasticsearch adapter delete_document' do
      described_class.new.perform('forum_post:123')

      expect(search_client).to have_received(:delete_document).with(document_id: 'forum_post:123')
    end

    it 'uses deterministic document_id from searchable records' do
      described_class.new.perform(document_id)

      expect(search_client).to have_received(:delete_document).with(document_id: "lounge_reply:#{lounge_reply.id}")
    end
  end
end
