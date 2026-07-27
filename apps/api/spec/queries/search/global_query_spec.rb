RSpec.describe Search::GlobalQuery do
  describe '#call' do
    subject(:result) { service.call }

    let(:query) { 'rails' }
    let(:limit) { 20 }
    let(:service) { described_class.new(query: query, limit: limit, client: search_client) }
    let(:search_client) { instance_double(Search::ElasticsearchAdapter) }
    let(:captured_search_body) { {} }
    let(:body_text) { 'A useful Rails lounge note' }
    let(:unavailable_attributes) do
      {
        code: 'search_unavailable',
        message: 'Search is temporarily unavailable',
        details: {}
      }
    end
    let(:raw_hit) do
      {
        '_id' => 'lounge_post:1',
        '_score' => 3.2,
        '_source' => {
          'type' => 'lounge_post',
          'record_id' => 1,
          'document_id' => 'lounge_post:1',
          'title' => 'Lounge post by alice',
          'body' => body_text,
          'author_username' => 'alice',
          'url' => '/lounge#lounge-post-1',
          'created_at' => '2026-05-10T12:00:00Z'
        }
      }
    end
    let(:search_response) do
      {
        'hits' => {
          'hits' => [ raw_hit ]
        }
      }
    end

    before do
      allow(search_client).to receive(:search) do |body:|
        captured_search_body.replace(body)
        search_response
      end
    end

    context 'with a blank query' do
      let(:query) { ' ' }

      it 'returns empty results without searching' do
        expect(result).to eq([])
        expect(search_client).not_to have_received(:search)
      end
    end

    context 'with a query shorter than two characters' do
      let(:query) { 'r' }

      it 'returns empty results without searching' do
        expect(result).to eq([])
        expect(search_client).not_to have_received(:search)
      end
    end

    context 'with a valid query' do
      let(:limit) { 10 }

      before { result }

      it 'sets search size and type filtering' do
        expect(captured_search_body[:size]).to eq(limit)
        expect(bool_query[:filter]).to include(terms: { type: described_class::SEARCH_TYPES })
        expect(bool_query[:minimum_should_match]).to eq(1)
      end

      it 'adds exact and prefix matching tiers for short fields' do
        expect(should_clauses).to include(
          hash_including(term: hash_including('title.keyword' => hash_including(value: query, boost: 20))),
          hash_including(prefix: hash_including('author_username.keyword' => hash_including(value: query, boost: 12)))
        )
      end

      it 'keeps body search on the regular full-text field' do
        all_multi_match_fields = multi_match_clauses.flat_map { |clause| clause[:fields] }

        expect(all_multi_match_fields).to include('body')
        expect(all_multi_match_fields.grep(/body\.ngram/)).to eq([])
      end
    end

    context 'with a username prefix fragment' do
      let(:query) { 'pa' }
      let(:limit) { 10 }

      before { result }

      it 'uses ngram matching so "pa" can find username "pawel"' do
        expect(multi_match_clauses).to include(
          hash_including(query: 'pa', fields: include('author_username.ngram^6'))
        )
      end
    end

    context 'with a username middle fragment' do
      let(:query) { 'wel' }
      let(:limit) { 10 }

      before { result }

      it 'uses ngram matching so "wel" can find username "pawel"' do
        expect(multi_match_clauses).to include(
          hash_including(query: 'wel', fields: include('author_username.ngram^6'))
        )
      end
    end

    context 'with a full username query' do
      let(:query) { 'pawel' }
      let(:limit) { 10 }

      before { result }

      it 'boosts exact matches above prefix and ngram matches' do
        exact_boost = author_exact_match.dig(:term, 'author_username.keyword', :boost)
        prefix_boost = author_prefix_match.dig(:prefix, 'author_username.keyword', :boost)
        ngram_boost = author_ngram_match[:fields].last.split('^').last.to_i

        expect(exact_boost).to be > prefix_boost
        expect(prefix_boost).to be > ngram_boost
      end
    end

    context 'with a two-character username fragment' do
      let(:query) { 'jo' }
      let(:limit) { 10 }

      before { result }

      it 'searches short username fragments' do
        expect(search_client).to have_received(:search)
        expect(multi_match_clauses).to include(
          hash_including(query: 'jo', fields: include('author_username.ngram^6'))
        )
      end
    end

    context 'with a title middle fragment' do
      let(:query) { 'astic' }
      let(:limit) { 10 }

      before { result }

      it 'uses title ngrams so topic titles can be found by a middle fragment' do
        expect(multi_match_clauses).to include(
          hash_including(query: 'astic', fields: include('title.ngram^6'))
        )
      end
    end

    context 'with Elasticsearch hits' do
      it 'returns raw hits from string-keyed response' do
        expect(result).to eq([ raw_hit ])
      end

      it 'does not build API result hashes' do
        expect(result.first).to include('_id', '_score', '_source')
        expect(result.first).not_to have_key(:type)
        expect(result.first).not_to have_key(:record_id)
      end
    end

    context 'with a symbol-keyed response' do
      let(:symbol_hit) do
        {
          _id: 'topic:1',
          _source: {
            type: 'topic',
            record_id: 1
          }
        }
      end
      let(:search_response) { { hits: { hits: [ symbol_hit ] } } }

      it 'returns raw hits from symbol-keyed response' do
        expect(result).to eq([ symbol_hit ])
      end
    end

    context 'with a long body' do
      let(:body_text) { 'a' * 200 }

      it 'does not truncate body' do
        expect(result.first.dig('_source', 'body')).to eq(body_text)
      end
    end

    context 'with no limit' do
      let(:limit) { nil }

      before { result }

      it 'uses the default limit' do
        expect(search_client).to have_received(:search).with(body: hash_including(size: 20))
      end
    end

    context 'with a limit above the maximum' do
      let(:limit) { 100 }

      before { result }

      it 'caps limit at 50' do
        expect(search_client).to have_received(:search).with(body: hash_including(size: 50))
      end
    end

    context 'when Elasticsearch fails' do
      before do
        allow(search_client).to receive(:search).and_raise(StandardError, 'connection failed')
      end

      it 'raises unavailable error' do
        expect { result }.to raise_error(UnavailableError) { |error|
          expect(error).to have_attributes(unavailable_attributes)
        }
      end
    end

    def bool_query
      captured_search_body.dig(:query, :bool)
    end

    def should_clauses
      bool_query.fetch(:should)
    end

    def multi_match_clauses
      should_clauses.filter_map { |clause| clause[:multi_match] }
    end

    def author_exact_match
      should_clauses.find { |clause| clause.dig(:term, 'author_username.keyword') }
    end

    def author_prefix_match
      should_clauses.find { |clause| clause.dig(:prefix, 'author_username.keyword') }
    end

    def author_ngram_match
      multi_match_clauses.find { |clause| clause[:fields].include?('author_username.ngram^6') }
    end
  end
end
