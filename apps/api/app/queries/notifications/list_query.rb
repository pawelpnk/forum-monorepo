module Notifications
  class ListQuery
    EXCLUDED_KINDS = %w[message content_report].freeze
    EXCLUDED_TARGET_TYPES = %w[conversation admin_report].freeze

    def initialize(user:, before_id:, limit:, include_chat: false)
      @user = user
      @before_id = before_id
      @limit = limit
      @include_chat = include_chat
    end

    def call
      {
        records: limited_scope,
        pagination_scope: filtered_scope
      }
    end

    private

    attr_reader :user, :before_id, :limit, :include_chat

    def limited_scope
      filtered_scope.limit(limit)
    end

    def filtered_scope
      return cursor_scope if include_chat

      without_chat_notifications
    end

    def cursor_scope
      @cursor_scope ||= filtered_by_cursor_scope
    end

    def filtered_by_cursor_scope
      return base_scope if before_id.blank?

      base_scope.where('id < ?', before_id)
    end

    def base_scope
      user
        .received_notifications
        .includes(:actor)
        .order(created_at: :desc, id: :desc)
    end

    def without_chat_notifications
      cursor_scope
        .where.not(kind: EXCLUDED_KINDS)
        .where(
          "metadata ->> 'target_type' IS NULL OR metadata ->> 'target_type' NOT IN (?)",
          EXCLUDED_TARGET_TYPES
        )
    end
  end
end
