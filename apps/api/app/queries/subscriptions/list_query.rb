module Subscriptions
  class ListQuery
    def initialize(user:)
      @user = user
    end

    def call
      user.subscriptions
          .includes(:subscribable)
          .order(created_at: :desc)
    end

    private

    attr_reader :user
  end
end
