module Search
  class IndexResponseBuilder
    def initialize(query:, limit:)
      @query = query
      @limit = limit
    end

    def call
      normalize_query
      load_hits
      build_results

      response_payload
    end

    private

    attr_reader :query, :limit, :normalized_query, :hits, :results

    def normalize_query
      @normalized_query = query.to_s
    end

    def load_hits
      @hits = Search::GlobalQuery.new(query: normalized_query, limit: limit).call
    end

    def build_results
      @results = hits.map do |hit|
        Search::HitPayloadBuilder.new(hit: hit).call
      end
    end

    def response_payload
      {
        query: normalized_query,
        results: results
      }
    end
  end
end
