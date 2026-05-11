module Search
  class Client
    INDEX_BODY = {
      settings: {
        number_of_shards: 1,
        number_of_replicas: 0,
        index: {
          max_ngram_diff: 18
        },
        analysis: {
          tokenizer: {
            search_ngram_tokenizer: {
              type: 'ngram',
              min_gram: 2,
              max_gram: 20,
              token_chars: %w[letter digit]
            }
          },
          analyzer: {
            search_ngram_analyzer: {
              tokenizer: 'search_ngram_tokenizer',
              filter: [ 'lowercase' ]
            }
          }
        }
      },
      mappings: {
        properties: {
          type: { type: 'keyword' },
          record_id: { type: 'integer' },
          document_id: { type: 'keyword' },
          title: {
            type: 'text',
            fields: {
              keyword: { type: 'keyword' },
              ngram: {
                type: 'text',
                analyzer: 'search_ngram_analyzer',
                search_analyzer: 'standard'
              }
            }
          },
          body: { type: 'text' },
          author_username: {
            type: 'text',
            fields: {
              keyword: { type: 'keyword' },
              ngram: {
                type: 'text',
                analyzer: 'search_ngram_analyzer',
                search_analyzer: 'standard'
              }
            }
          },
          url: { type: 'keyword' },
          created_at: { type: 'date' }
        }
      }
    }.freeze

    def initialize(client: nil, url: Rails.application.config.elasticsearch_url)
      @client = client
      @url = url
    end

    def ping
      client.ping
    end

    def create_index_if_missing
      return false if client.indices.exists?(index: index_name)

      client.indices.create(index: index_name, body: INDEX_BODY)
      true
    end

    def delete_index
      client.indices.delete(index: index_name)
      true
    rescue StandardError => e
      raise unless not_found_error?(e)

      false
    end

    def index_document(document_id:, body:)
      client.index(index: index_name, id: document_id, body: body)
    end

    def search(body:)
      client.search(index: index_name, body: body)
    end

    def delete_document(document_id:)
      client.delete(index: index_name, id: document_id)
      true
    rescue StandardError => e
      raise unless not_found_error?(e)

      false
    end

    def raw
      client
    end

    private

    attr_reader :url

    def index_name
      Search::IndexName::INDEX_NAME
    end

    def client
      @client ||= Elasticsearch::Client.new(url: url, log: false)
    end

    def not_found_error?(error)
      error.respond_to?(:status) && error.status.to_i == 404
    end
  end
end
