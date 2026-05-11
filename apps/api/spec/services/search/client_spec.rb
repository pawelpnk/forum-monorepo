RSpec.describe Search::Client do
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

  describe '#create_index_if_missing' do
    let(:indices_client) { instance_spy(SearchClientIndices, exists?: false, create: true) }
    let(:elasticsearch_client) { instance_double(Elasticsearch::Client, indices: indices_client) }

    before do
      stub_const(
        'SearchClientIndices',
        Class.new do
          def exists?(index:) = nil
          def create(index:, body:) = nil
        end
      )
    end

    it 'creates the configured search index when missing' do
      result = described_class.new(client: elasticsearch_client).create_index_if_missing

      expect(result).to be(true)
      expect(indices_client).to have_received(:create).with(
        index: Search::IndexName::INDEX_NAME,
        body: Search::Client::INDEX_BODY
      )
    end
  end

  describe '#ping' do
    let(:elasticsearch_client) { instance_double(Elasticsearch::Client, ping: true) }

    it 'delegates to the Elasticsearch client' do
      result = described_class.new(client: elasticsearch_client).ping

      expect(result).to be(true)
      expect(elasticsearch_client).to have_received(:ping)
    end
  end

  describe '#index_document' do
    let(:elasticsearch_client) { instance_double(Elasticsearch::Client, index: true) }

    it 'indexes the document into the configured search index' do
      body = { document_id: 'user:1', type: 'user' }

      described_class.new(client: elasticsearch_client).index_document(document_id: 'user:1', body: body)

      expect(elasticsearch_client).to have_received(:index).with(
        index: Search::IndexName::INDEX_NAME,
        id: 'user:1',
        body: body
      )
    end
  end

  describe '#search' do
    let(:elasticsearch_client) { instance_double(Elasticsearch::Client, search: { 'hits' => { 'hits' => [] } }) }

    it 'searches the configured search index' do
      body = { query: { match_all: {} } }

      result = described_class.new(client: elasticsearch_client).search(body: body)

      expect(result).to eq('hits' => { 'hits' => [] })
      expect(elasticsearch_client).to have_received(:search).with(index: Search::IndexName::INDEX_NAME, body: body)
    end
  end

  describe '#delete_document' do
    let(:elasticsearch_client) { instance_double(Elasticsearch::Client, delete: true) }
    let(:not_found_error_class) do
      Class.new(StandardError) do
        def status = 404
      end
    end

    it 'deletes the document from the configured search index' do
      result = described_class.new(client: elasticsearch_client).delete_document(document_id: 'user:1')

      expect(result).to be(true)
      expect(elasticsearch_client).to have_received(:delete).with(index: Search::IndexName::INDEX_NAME, id: 'user:1')
    end

    it 'ignores not found responses' do
      allow(elasticsearch_client).to receive(:delete).and_raise(not_found_error_class)

      result = described_class.new(client: elasticsearch_client).delete_document(document_id: 'missing:1')

      expect(result).to be(false)
    end
  end

  describe '#raw' do
    let(:elasticsearch_client) { instance_double(Elasticsearch::Client) }

    it 'returns the configured Elasticsearch client' do
      result = described_class.new(client: elasticsearch_client).raw

      expect(result).to eq(elasticsearch_client)
    end
  end
end
