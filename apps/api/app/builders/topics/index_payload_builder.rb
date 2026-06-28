module Topics
  class IndexPayloadBuilder
    DEFAULT_PER_PAGE = 20

    def initialize(category:, current_user:, params:)
      @category = category
      @current_user = current_user
      @params = params
    end

    def call
      build_pagination_params
      load_topics
      build_serialization_context
      build_pagination

      response_payload
    end

    private

    attr_reader :category,
                :current_user,
                :params,
                :pagination_params,
                :query_result,
                :topics,
                :serialization_context,
                :pagination

    def build_pagination_params
      @pagination_params = Pagination::Params.new(
        params: params,
        default_per_page: DEFAULT_PER_PAGE
      ).call
    end

    def load_topics
      @query_result = ::Topics::PaginatedListQuery.new(
        category: category,
        page: pagination_params[:page],
        per_page: pagination_params[:per_page]
      ).call

      @topics = query_result[:records]
    end

    def build_serialization_context
      @serialization_context = ::Topics::IndexSerializationContextBuilder.new(
        topics: topics,
        current_user: current_user
      ).call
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
        topics: topics,
        serialization_context: serialization_context,
        pagination: pagination
      }
    end
  end
end
