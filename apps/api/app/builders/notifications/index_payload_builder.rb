module Notifications
  class IndexPayloadBuilder
    DEFAULT_LIMIT = 20

    def initialize(user:, params:)
      @user = user
      @params = params
    end

    def call
      build_pagination_params
      build_query
      load_notifications
      build_pagination

      {
        notifications: notifications,
        pagination: pagination
      }
    end

    private

    attr_reader :user, :params, :pagination_params, :query, :notifications, :pagination

    def build_pagination_params
      @pagination_params = Pagination::CursorParams.new(
        params: params,
        default_limit: DEFAULT_LIMIT
      ).call
    end

    def build_query
      @query = Notifications::ListQuery.new(
        user: user,
        before_id: pagination_params[:before_id],
        limit: pagination_params[:limit]
      )
    end

    def load_notifications
      @notifications = query.call
    end

    def build_pagination
      @pagination = Pagination::InfiniteMetadataBuilder.new(
        scope: query.filtered_scope,
        records: notifications
      ).call
    end
  end
end
