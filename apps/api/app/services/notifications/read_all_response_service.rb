module Notifications
  class ReadAllResponseService
    def initialize(user:)
      @user = user
    end

    def call
      mark_all_read

      { unread_count: load_unread_count }
    end

    private

    attr_reader :user

    def mark_all_read
      Notifications::RegularUnreadQuery.new(user: user).call.update_all(read_at: Time.current)
    end

    def load_unread_count
      Notifications::UnreadCountQuery.new(user: user).call
    end
  end
end
