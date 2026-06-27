module LoungePosts
  class IndexPayloadBuilder
    DEFAULT_LIMIT = 20

    def initialize(current_user:, params:)
      @current_user = current_user
      @params = params
    end

    def call
      build_pagination_params
      build_query
      load_lounge_posts
      build_serialization_context
      build_pagination

      {
        lounge_posts: lounge_posts,
        serialization_context: serialization_context,
        pagination: pagination
      }
    end

    private

    attr_reader :current_user,
                :params,
                :pagination_params,
                :query,
                :lounge_posts,
                :serialization_context,
                :pagination

    def build_pagination_params
      @pagination_params = Pagination::CursorParams.new(
        params: params,
        default_limit: DEFAULT_LIMIT
      ).call
    end

    def build_query
      @query = LoungePosts::ListQuery.new(
        before_id: pagination_params[:before_id],
        limit: pagination_params[:limit]
      )
    end

    def load_lounge_posts
      @lounge_posts = query.call.to_a
    end

    def build_serialization_context
      @serialization_context = LoungePosts::IndexSerializationContextBuilder.new(
        lounge_posts: lounge_posts,
        current_user: current_user
      ).call
    end

    def build_pagination
      @pagination = Pagination::InfiniteMetadataBuilder.new(
        scope: query.scope,
        records: lounge_posts
      ).call
    end
  end
end
