module Notifications
  class ListQuery
    def initialize(user:, before_id:, limit:, include_chat: false)
      @user = user
      @before_id = before_id
      @limit = limit
      @include_chat = include_chat
    end

    def call
      filtered_scope.limit(limit)
    end

    def scope
      @scope ||= begin
        relation = user.received_notifications.includes(:actor).order(created_at: :desc, id: :desc)
        relation = relation.where('id < ?', before_id) if before_id
        relation
      end
    end

    def filtered_scope
      return scope if include_chat

      scope
        .where.not(kind: %w[message content_report])
        .where("metadata ->> 'target_type' IS NULL OR metadata ->> 'target_type' NOT IN (?)", %w[conversation admin_report])
    end

    private

    attr_reader :user, :before_id, :limit, :include_chat
  end
end
