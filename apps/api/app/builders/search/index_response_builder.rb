module Search
  class IndexResponseBuilder
    def initialize(query:, limit:)
      @query = query
      @limit = limit
    end

    def call
      normalize_query
      search_results

      response_payload
    end

    private

    attr_reader :query, :limit, :normalized_query, :results

    def normalize_query
      @normalized_query = query.to_s
    end

    def search_results
      @results = Search::GlobalQuery.new(query: normalized_query, limit: limit).call
    end

    def response_payload
      {
        query: normalized_query,
        results: results
      }
    end
  end
end
