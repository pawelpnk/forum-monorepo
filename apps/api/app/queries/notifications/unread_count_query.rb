module Notifications
  class UnreadCountQuery
    def initialize(user:)
      @user = user
    end

    def call
      Notifications::RegularUnreadQuery.new(user: user).call.count
    end

    private

    attr_reader :user
  end
end
