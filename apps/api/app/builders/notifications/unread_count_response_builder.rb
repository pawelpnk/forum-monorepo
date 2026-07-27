module Notifications
  class UnreadCountResponseBuilder
    def initialize(user:)
      @user = user
    end

    def call
      { unread_count: load_unread_count }
    end

    private

    attr_reader :user

    def load_unread_count
      Notifications::UnreadCountQuery.new(user: user).call
    end
  end
end
