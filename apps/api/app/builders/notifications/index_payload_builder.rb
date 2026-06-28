module Notifications
  class IndexPayloadBuilder
    DEFAULT_LIMIT = 20

    def initialize(user:, params:)
      @user = user
      @params = params
    end

    def call
      build_pagination_params
      load_notifications
      build_pagination

      response_payload
    end

    private

    attr_reader :user,
                :params,
                :pagination_params,
                :query_result,
                :notifications,
                :pagination

    def build_pagination_params
      @pagination_params = Pagination::CursorParams.new(
        params: params,
        default_limit: DEFAULT_LIMIT
      ).call
    end

    def load_notifications
      @query_result = Notifications::ListQuery.new(
        user: user,
        before_id: pagination_params[:before_id],
        limit: pagination_params[:limit]
      ).call

      @notifications = query_result[:records]
    end

    def build_pagination
      @pagination = Pagination::InfiniteMetadataBuilder.new(
        scope: query_result[:pagination_scope],
        records: notifications
      ).call
    end

    def response_payload
      {
        notifications: notifications,
        pagination: pagination
      }
    end
  end
end
