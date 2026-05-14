RSpec.describe Search::GlobalQuery do
  describe '#call' do
    let(:search_client) { instance_double(Search::Client) }
    let(:captured_search_body) { {} }
    let(:bool_query) { captured_search_body.dig(:query, :bool) }
    let(:should_clauses) { bool_query.fetch(:should) }
    let(:multi_match_clauses) { should_clauses.filter_map { |clause| clause[:multi_match] } }
    let(:author_exact_match) { should_clauses.find { |clause| clause.dig(:term, 'author_username.keyword') } }
    let(:author_prefix_match) { should_clauses.find { |clause| clause.dig(:prefix, 'author_username.keyword') } }
    let(:author_ngram_match) { multi_match_clauses.find { |clause| clause[:fields].include?('author_username.ngram^6') } }
    let(:call_global_query) { proc { described_class.new(query: 'rails', limit: 20, client: search_client).call } }
    let(:unavailable_attributes) do
      {
        code: 'search_unavailable',
        message: 'Search is temporarily unavailable',
        details: {}
      }
    end
    let(:normalized_result) do
      {
        type: 'lounge_post',
        record_id: 1,
        title: 'Lounge post by alice',
        excerpt: 'A useful Rails lounge note',
        url: '/lounge#lounge-post-1',
        created_at: '2026-05-10T12:00:00Z'
      }
    end
    let(:search_response) do
      {
        'hits' => {
          'hits' => [
            {
              '_id' => 'lounge_post:1',
              '_score' => 3.2,
              '_source' => {
                'type' => 'lounge_post',
                'record_id' => 1,
                'document_id' => 'lounge_post:1',
                'title' => 'Lounge post by alice',
                'body' => 'A useful Rails lounge note',
                'author_username' => 'alice',
                'url' => '/lounge#lounge-post-1',
                'created_at' => '2026-05-10T12:00:00Z'
              }
            }
          ]
        }
      }
    end

    before do
      allow(search_client).to receive(:search) do |body:|
        captured_search_body.replace(body)
        search_response
      end
    end

    it 'returns empty results for blank query' do
      results = described_class.new(query: ' ', limit: 20, client: search_client).call

      expect(results).to eq([])
      expect(search_client).not_to have_received(:search)
    end

    it 'returns empty results for query shorter than two characters' do
      results = described_class.new(query: 'r', limit: 20, client: search_client).call

      expect(results).to eq([])
      expect(search_client).not_to have_received(:search)
    end

    it 'sets search size and type filtering' do
      described_class.new(query: 'rails', limit: 10, client: search_client).call

      expect(captured_search_body[:size]).to eq(10)
      expect(bool_query[:filter]).to include(terms: { type: described_class::SEARCH_TYPES })
      expect(bool_query[:minimum_should_match]).to eq(1)
    end

    it 'adds exact and prefix matching tiers for short fields' do
      described_class.new(query: 'rails', limit: 10, client: search_client).call

      expect(should_clauses).to include(
        hash_including(term: hash_including('title.keyword' => hash_including(value: 'rails', boost: 20))),
        hash_including(prefix: hash_including('author_username.keyword' => hash_including(value: 'rails', boost: 12)))
      )
    end

    it 'uses ngram matching so "pa" can find username "pawel"' do
      described_class.new(query: 'pa', limit: 10, client: search_client).call

      expect(multi_match_clauses).to include(
        hash_including(query: 'pa', fields: include('author_username.ngram^6'))
      )
    end

    it 'uses ngram matching so "wel" can find username "pawel"' do
      described_class.new(query: 'wel', limit: 10, client: search_client).call

      expect(multi_match_clauses).to include(
        hash_including(query: 'wel', fields: include('author_username.ngram^6'))
      )
    end

    it 'boosts full username exact matches above prefix and ngram matches' do
      described_class.new(query: 'pawel', limit: 10, client: search_client).call

      exact_boost = author_exact_match.dig(:term, 'author_username.keyword', :boost)
      prefix_boost = author_prefix_match.dig(:prefix, 'author_username.keyword', :boost)
      ngram_boost = author_ngram_match[:fields].last.split('^').last.to_i

      expect(exact_boost).to be > prefix_boost
      expect(prefix_boost).to be > ngram_boost
    end

    it 'searches two-character fragments for short usernames' do
      described_class.new(query: 'jo', limit: 10, client: search_client).call

      expect(search_client).to have_received(:search)
      expect(multi_match_clauses).to include(
        hash_including(query: 'jo', fields: include('author_username.ngram^6'))
      )
    end

    it 'uses title ngrams so topic titles can be found by a middle fragment' do
      described_class.new(query: 'astic', limit: 10, client: search_client).call

      expect(multi_match_clauses).to include(
        hash_including(query: 'astic', fields: include('title.ngram^6'))
      )
    end

    it 'keeps body search on the regular full-text field' do
      described_class.new(query: 'rails', limit: 10, client: search_client).call

      all_multi_match_fields = multi_match_clauses.flat_map { |clause| clause[:fields] }

      expect(all_multi_match_fields).to include('body')
      expect(all_multi_match_fields.grep(/body\.ngram/)).to eq([])
    end

    it 'maps hits into normalized results' do
      results = described_class.new(query: 'rails', limit: 10, client: search_client).call

      expect(results).to eq([ normalized_result ])
    end

    it 'does not expose raw Elasticsearch internals' do
      results = described_class.new(query: 'rails', limit: 10, client: search_client).call

      expect(results.first.keys).to match_array(%i[type record_id title excerpt url created_at])
      expect(results.first).not_to have_key(:_id)
      expect(results.first).not_to have_key(:_score)
      expect(results.first).not_to have_key(:document_id)
      expect(results.first).not_to have_key(:author_username)
    end

    it 'uses the default limit' do
      described_class.new(query: 'rails', limit: nil, client: search_client).call

      expect(search_client).to have_received(:search).with(body: hash_including(size: 20))
    end

    it 'caps limit at 50' do
      described_class.new(query: 'rails', limit: 100, client: search_client).call

      expect(search_client).to have_received(:search).with(body: hash_including(size: 50))
    end

    it 'raises unavailable when Elasticsearch fails' do
      allow(search_client).to receive(:search).and_raise(StandardError, 'connection failed')

      expect(&call_global_query).to raise_error(UnavailableError) { |error|
        expect(error).to have_attributes(unavailable_attributes)
      }
    end
  end
end
