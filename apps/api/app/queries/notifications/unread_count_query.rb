module Notifications
  class UnreadCountQuery
    def initialize(user:)
      @user = user
    end

    def call
      regular_unread_scope.count
    end

    private

    attr_reader :user

    def regular_unread_scope
      user.received_notifications.unread
          .where.not(kind: %w[message content_report])
          .where("metadata ->> 'target_type' IS NULL OR metadata ->> 'target_type' NOT IN (?)", %w[conversation admin_report])
    end
  end
end
