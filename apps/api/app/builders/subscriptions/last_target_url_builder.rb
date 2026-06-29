module Subscriptions
  class LastTargetUrlBuilder
    def initialize(subscription:)
      @subscription = subscription
      @subscribable = subscription.subscribable
    end

    def call
      ensure_supported!
      target_url
    end

    private

    attr_reader :subscription, :subscribable

    def ensure_supported!
      Subscriptions::SupportedSubscribableValidator.new(record: subscribable).call
    end

    def target_url
      case subscribable
      when Topic
        topic_url
      when LoungePost
        lounge_post_url
      end
    end

    def topic_url
      return "/topics/#{subscribable.id}/posts" unless latest_post

      Posts::TargetUrlBuilder.new(post: latest_post).call
    end

    def latest_post
      @latest_post ||= subscribable.posts.reorder(created_at: :desc, id: :desc).first
    end

    def lounge_post_url
      return LoungePosts::TargetUrlBuilder.new(record: subscribable).call unless latest_reply

      LoungePosts::TargetUrlBuilder.new(record: latest_reply).call
    end

    def latest_reply
      @latest_reply ||= subscribable.lounge_replies.reorder(created_at: :desc, id: :desc).first
    end
  end
end
