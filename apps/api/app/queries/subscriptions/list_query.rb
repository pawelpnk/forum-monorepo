module Subscriptions
  class ListQuery
    def initialize(user:)
      @user = user
    end

    def call
      load_subscriptions
      preload_lounge_post_users

      subscriptions
    end

    private

    attr_reader :user, :subscriptions

    def load_subscriptions
      @subscriptions = user
                       .subscriptions
                       .includes(:subscribable)
                       .order(created_at: :desc)
    end

    def preload_lounge_post_users
      lounge_posts = subscribables_of_type(LoungePost)
      return if lounge_posts.empty?

      ActiveRecord::Associations::Preloader.new(
        records: lounge_posts,
        associations: :user
      ).call
    end

    def subscribables_of_type(type)
      subscriptions
        .map(&:subscribable)
        .select { |record| record.is_a?(type) }
    end
  end
end
