RSpec.describe Search::IndexDocumentJob, type: :job do
  describe '#perform' do
    let(:search_client) { instance_double(Search::ElasticsearchAdapter, index_document: true) }
    let(:author) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:topic) { create(:topic, user: author, title: 'Welcome') }
    let(:post_record) { create(:post, topic: topic, user: author, body: 'Forum body') }

    before do
      allow(Search::ElasticsearchAdapter).to receive(:new).and_return(search_client)
    end

    it 'builds document and sends it to the Elasticsearch adapter' do
      described_class.new.perform('Post', post_record.id)

      expect(search_client).to have_received(:index_document).with(
        document_id: "forum_post:#{post_record.id}",
        body: hash_including(type: 'forum_post', body: 'Forum body')
      )
    end

    it 'uses deterministic document_id' do
      described_class.new.perform('Post', post_record.id)

      expect(search_client).to have_received(:index_document).with(
        document_id: "forum_post:#{post_record.id}",
        body: hash_including(document_id: "forum_post:#{post_record.id}")
      )
    end

    it 'does nothing if record is missing' do
      described_class.new.perform('Post', -1)

      expect(search_client).not_to have_received(:index_document)
    end
  end
end
