module Subscriptions
  class IndexResponseBuilder
    def initialize(user:)
      @user = user
    end

    def call
      load_subscriptions
      build_response
    end

    private

    attr_reader :user, :subscriptions

    def load_subscriptions
      @subscriptions = Subscriptions::ListQuery.new(user: user).call
    end

    def build_response
      Subscriptions::GroupedResponseBuilder.new(
        subscriptions: subscriptions,
        current_user: user
      ).call
    end
  end
end
