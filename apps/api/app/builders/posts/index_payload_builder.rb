module Posts
  class IndexPayloadBuilder
    def initialize(topic_id:, params:)
      @topic_id = topic_id
      @params = params
    end

    def call
      build_pagination_params
      load_query_result
      assign_query_result
      build_pagination

      response_payload
    end

    private

    attr_reader :topic_id,
                :params,
                :pagination_params,
                :query_result,
                :topic,
                :posts,
                :pagination

    def build_pagination_params
      @pagination_params = Pagination::Params.new(
        params: params,
        default_per_page: ::Posts::PaginatedListQuery::DEFAULT_PER_PAGE
      ).call
    end

    def load_query_result
      @query_result = ::Posts::PaginatedListQuery.new(
        topic_id: topic_id,
        page: pagination_params[:page],
        per_page: pagination_params[:per_page]
      ).call
    end

    def assign_query_result
      @topic = query_result[:topic]
      @posts = query_result[:records]
    end

    def build_pagination
      @pagination = Pagination::MetadataBuilder.new(
        scope: query_result[:pagination_scope],
        page: pagination_params[:page],
        per_page: pagination_params[:per_page]
      ).call
    end

    def response_payload
      {
        topic: topic,
        posts: posts,
        pagination: pagination
      }
    end
  end
end
