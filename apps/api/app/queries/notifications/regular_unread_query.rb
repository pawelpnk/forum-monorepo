module Notifications
  class RegularUnreadQuery
    EXCLUDED_KINDS = %w[message content_report].freeze
    EXCLUDED_TARGET_TYPES = %w[conversation admin_report].freeze

    def initialize(user:)
      @user = user
    end

    def call
      user.received_notifications.unread
          .where.not(kind: EXCLUDED_KINDS)
          .where(
            "metadata ->> 'target_type' IS NULL OR metadata ->> 'target_type' NOT IN (?)",
            EXCLUDED_TARGET_TYPES
          )
    end

    private

    attr_reader :user
  end
end
