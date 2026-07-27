RSpec.describe Search::ElasticsearchAdapter do
  subject(:client) { described_class.new }

  let(:indices_client) { instance_spy(SearchClientIndices, exists?: false, create: true, delete: true) }
  let(:elasticsearch_client) do
    instance_double(
      Elasticsearch::Client,
      indices: indices_client,
      ping: true,
      index: true,
      search: { 'hits' => { 'hits' => [] } },
      delete: true
    )
  end
  let(:not_found_error_class) do
    Class.new(StandardError) do
      def status = 404
    end
  end
  let(:server_error_class) do
    Class.new(StandardError) do
      def status = 500
    end
  end

  before do
    stub_const(
      'SearchClientIndices',
      Class.new do
        def exists?(index:) = nil
        def create(index:, body:) = nil
        def delete(index:) = nil
      end
    )
    allow(Elasticsearch::Client).to receive(:new).and_return(elasticsearch_client)
  end

  describe 'INDEX_BODY' do
    let(:settings) { described_class::INDEX_BODY.fetch(:settings) }
    let(:properties) { described_class::INDEX_BODY.dig(:mappings, :properties) }

    it 'configures a lowercase ngram analyzer for short searchable fields' do
      tokenizer = settings.dig(:analysis, :tokenizer, :search_ngram_tokenizer)
      analyzer = settings.dig(:analysis, :analyzer, :search_ngram_analyzer)

      expect(settings.dig(:index, :max_ngram_diff)).to eq(18)
      expect(tokenizer).to include(type: 'ngram', min_gram: 2, max_gram: 20)
      expect(tokenizer[:token_chars]).to eq(%w[letter digit])
      expect(analyzer).to include(tokenizer: 'search_ngram_tokenizer', filter: [ 'lowercase' ])
    end

    it 'adds keyword and ngram subfields to title' do
      expect(properties.dig(:title, :fields, :keyword)).to eq(type: 'keyword')
      expect(properties.dig(:title, :fields, :ngram)).to include(
        type: 'text',
        analyzer: 'search_ngram_analyzer',
        search_analyzer: 'standard'
      )
    end

    it 'adds keyword and ngram subfields to author username' do
      expect(properties.dig(:author_username, :fields, :keyword)).to eq(type: 'keyword')
      expect(properties.dig(:author_username, :fields, :ngram)).to include(
        type: 'text',
        analyzer: 'search_ngram_analyzer',
        search_analyzer: 'standard'
      )
    end

    it 'does not add ngram fields to body' do
      expect(properties[:body]).to eq(type: 'text')
      expect(properties.dig(:body, :fields, :ngram)).to be_nil
    end
  end

  describe '#ping' do
    it 'delegates to the Elasticsearch client' do
      result = client.ping

      expect(result).to be(true)
      expect(elasticsearch_client).to have_received(:ping)
    end

    it 'builds the Elasticsearch client with the configured URL' do
      client.ping

      expect(Elasticsearch::Client).to have_received(:new).with(
        url: Rails.application.config.elasticsearch_url,
        log: false
      )
    end
  end

  describe '#create_index_if_missing' do
    it 'returns false when the index exists' do
      allow(indices_client).to receive(:exists?).and_return(true)

      result = client.create_index_if_missing

      expect(result).to be(false)
      expect(indices_client).not_to have_received(:create)
    end

    it 'creates the configured search index when missing' do
      result = client.create_index_if_missing

      expect(result).to be(true)
      expect(indices_client).to have_received(:create).with(
        index: Search::IndexName::INDEX_NAME,
        body: Search::ElasticsearchAdapter::INDEX_BODY
      )
    end
  end

  describe '#delete_index' do
    it 'deletes the configured search index' do
      result = client.delete_index

      expect(result).to be(true)
      expect(indices_client).to have_received(:delete).with(index: Search::IndexName::INDEX_NAME)
    end

    it 'ignores not found responses' do
      allow(indices_client).to receive(:delete).and_raise(not_found_error_class)

      result = client.delete_index

      expect(result).to be(false)
    end

    it 're-raises non-not-found errors' do
      allow(indices_client).to receive(:delete).and_raise(server_error_class)

      expect { client.delete_index }.to raise_error(server_error_class)
    end
  end

  describe '#index_document' do
    it 'indexes the document into the configured search index' do
      body = { document_id: 'user:1', type: 'user' }

      client.index_document(document_id: 'user:1', body: body)

      expect(elasticsearch_client).to have_received(:index).with(
        index: Search::IndexName::INDEX_NAME,
        id: 'user:1',
        body: body
      )
    end
  end

  describe '#search' do
    it 'searches the configured search index' do
      body = { query: { match_all: {} } }

      result = client.search(body: body)

      expect(result).to eq('hits' => { 'hits' => [] })
      expect(elasticsearch_client).to have_received(:search).with(index: Search::IndexName::INDEX_NAME, body: body)
    end
  end

  describe '#delete_document' do
    it 'deletes the document from the configured search index' do
      result = client.delete_document(document_id: 'user:1')

      expect(result).to be(true)
      expect(elasticsearch_client).to have_received(:delete).with(index: Search::IndexName::INDEX_NAME, id: 'user:1')
    end

    it 'ignores not found responses' do
      allow(elasticsearch_client).to receive(:delete).and_raise(not_found_error_class)

      result = client.delete_document(document_id: 'missing:1')

      expect(result).to be(false)
    end

    it 're-raises non-not-found errors' do
      allow(elasticsearch_client).to receive(:delete).and_raise(server_error_class)

      expect { client.delete_document(document_id: 'user:1') }.to raise_error(server_error_class)
    end
  end
end
