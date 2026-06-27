module Posts
  class IndexPayloadBuilder
    def initialize(topic_id:, params:)
      @topic_id = topic_id
      @params = params
    end

    def call
      {
        topic: query.topic,
        posts: posts,
        pagination: pagination
      }
    end

    private

    attr_reader :topic_id, :params

    def pagination_params
      @pagination_params ||= Pagination::Params.new(
        params: params,
        default_per_page: ::Posts::PaginatedListQuery::DEFAULT_PER_PAGE
      ).call
    end

    def query
      @query ||= ::Posts::PaginatedListQuery.new(
        topic_id: topic_id,
        page: pagination_params[:page],
        per_page: pagination_params[:per_page]
      )
    end

    def posts
      @posts ||= query.call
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
