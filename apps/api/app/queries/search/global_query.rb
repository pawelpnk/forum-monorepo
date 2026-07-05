module Search
  class GlobalQuery
    DEFAULT_LIMIT = 20
    MAX_LIMIT = 50
    SEARCH_TYPES = %w[
      user
      topic
      forum_post
      lounge_post
      lounge_reply
    ].freeze

    def initialize(query:, limit:, client: Search::ElasticsearchAdapter.new)
      @query = query.to_s.strip
      @limit = limit
      @client = client
    end

    def call
      return [] if query.length < 2

      hits_from(search_response)
    end

    private

    attr_reader :query, :limit, :client

    def search_body
      {
        size: normalized_limit,
        query: {
          bool: {
            filter: [ type_filter ],
            should: should_queries,
            minimum_should_match: 1
          }
        }
      }
    end

    def type_filter
      { terms: { type: SEARCH_TYPES } }
    end

    def should_queries
      [
        exact_keyword_match('title.keyword'),
        exact_keyword_match('author_username.keyword'),
        prefix_keyword_match('title.keyword'),
        prefix_keyword_match('author_username.keyword'),
        ngram_match,
        full_text_match
      ]
    end

    def exact_keyword_match(field)
      {
        term: {
          field => {
            value: query,
            boost: 20,
            case_insensitive: true
          }
        }
      }
    end

    def prefix_keyword_match(field)
      {
        prefix: {
          field => {
            value: query,
            boost: 12,
            case_insensitive: true
          }
        }
      }
    end

    def ngram_match
      {
        multi_match: {
          query: query,
          fields: [
            'title.ngram^6',
            'author_username.ngram^6'
          ]
        }
      }
    end

    def full_text_match
      {
        multi_match: {
          query: query,
          fields: [
            'title^3',
            'author_username^2',
            'body'
          ],
          fuzziness: 'AUTO'
        }
      }
    end

    def search_response
      client.search(body: search_body)
    rescue StandardError
      raise UnavailableError.new(
        'Search is temporarily unavailable',
        code: 'search_unavailable'
      )
    end

    def normalized_limit
      requested_limit = limit.to_i
      requested_limit = DEFAULT_LIMIT if requested_limit <= 0

      [ requested_limit, MAX_LIMIT ].min
    end

    def hits_from(response)
      response.dig('hits', 'hits') || response.dig(:hits, :hits) || []
    end
  end
end
