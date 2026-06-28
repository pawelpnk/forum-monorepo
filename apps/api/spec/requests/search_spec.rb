RSpec.describe 'Search', type: :request do
  describe 'GET /search' do
    let(:results) do
      [
        {
          type: 'lounge_post',
          record_id: 1,
          title: 'Lounge post by alice',
          excerpt: 'A useful Rails lounge note',
          url: '/lounge#lounge-post-1',
          created_at: '2026-05-10T12:00:00Z'
        }
      ]
    end
    let(:raw_hit) do
      {
        '_source' => {
          'type' => 'lounge_post',
          'record_id' => 1,
          'title' => 'Lounge post by alice',
          'body' => 'A useful Rails lounge note',
          'url' => '/lounge#lounge-post-1',
          'created_at' => '2026-05-10T12:00:00Z'
        }
      }
    end
    let(:search_query) { instance_double(Search::GlobalQuery) }
    let(:unavailable_error) do
      {
        'code' => 'search_unavailable',
        'message' => 'Search is temporarily unavailable',
        'details' => {}
      }
    end
    let(:search_unavailable_exception) do
      UnavailableError.new(
        'Search is temporarily unavailable',
        code: 'search_unavailable'
      )
    end

    it 'renders index response builder payload' do
      payload = { query: 'rails', results: results }
      index_response_builder = instance_double(Search::IndexResponseBuilder, call: payload)

      allow(Search::IndexResponseBuilder).to receive(:new).and_return(index_response_builder)

      get '/search', params: { q: 'rails', limit: 5 }

      expect(Search::IndexResponseBuilder).to have_received(:new).with(query: 'rails', limit: '5')
      expect(response_json).to eq(JSON.parse(payload.to_json))
    end

    it 'returns empty results for blank query' do
      get '/search', params: { q: '' }

      expect(response).to have_http_status(:ok)
      expect(response_json).to eq('query' => '', 'results' => [])
    end

    it 'returns empty results for query shorter than two characters' do
      get '/search', params: { q: 'r' }

      expect(response).to have_http_status(:ok)
      expect(response_json).to eq('query' => 'r', 'results' => [])
    end

    it 'returns normalized search results' do
      allow(Search::GlobalQuery).to receive(:new).and_return(instance_double(Search::GlobalQuery, call: [ raw_hit ]))

      get '/search', params: { q: 'rails' }

      expect(response).to have_http_status(:ok)
      expect(response_json).to eq('query' => 'rails', 'results' => JSON.parse(results.to_json))
    end

    it 'handles Elasticsearch unavailable with a controlled error' do
      allow(Search::GlobalQuery).to receive(:new).and_return(search_query)
      allow(search_query).to receive(:call).and_raise(search_unavailable_exception)

      get '/search', params: { q: 'rails' }

      expect(response).to have_http_status(:service_unavailable)
      expect(response_json).to eq('error' => unavailable_error)
    end
  end
end
