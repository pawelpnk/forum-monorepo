module Topics
  class IndexPayloadBuilder
    DEFAULT_PER_PAGE = 20

    def initialize(category:, current_user:, params:)
      @category = category
      @current_user = current_user
      @params = params
    end

    def call
      {
        topics: topics,
        serialization_context: serialization_context,
        pagination: pagination
      }
    end

    private

    attr_reader :category, :current_user, :params

    def pagination_params
      @pagination_params ||= Pagination::Params.new(
        params: params,
        default_per_page: DEFAULT_PER_PAGE
      ).call
    end

    def query
      @query ||= ::Topics::PaginatedListQuery.new(
        category: category,
        page: pagination_params[:page],
        per_page: pagination_params[:per_page]
      )
    end

    def topics
      @topics ||= query.call
    end

    def serialization_context
      @serialization_context ||= ::Topics::IndexSerializationContextBuilder.new(
        topics: topics,
        current_user: current_user
      ).call
    end

    def pagination
      @pagination ||= Pagination::MetadataBuilder.new(
        scope: query.scope,
        page: pagination_params[:page],
        per_page: pagination_params[:per_page]
      ).call
    end
  end
end
