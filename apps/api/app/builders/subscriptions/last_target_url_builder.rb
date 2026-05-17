module Subscriptions
  class LastTargetUrlBuilder
    def initialize(subscription:)
      @subscription = subscription
      @subscribable = subscription.subscribable
    end

    def call
      case subscribable
      when Topic
        topic_url
      when LoungePost
        lounge_post_url
      else
        raise ArgumentError, "Unsupported subscribable: #{subscribable.class.name}"
      end
    end

    private

    attr_reader :subscription, :subscribable

    def topic_url
      return "/topics/#{subscribable.id}/posts" unless latest_post

      "/topics/#{subscribable.id}/posts#post-#{latest_post.id}"
    end

    def latest_post
      @latest_post ||= subscribable.posts.reorder(created_at: :desc, id: :desc).first
    end

    def lounge_post_url
      return "/lounge#lounge-post-#{subscribable.id}" unless latest_reply

      "/lounge#lounge-reply-#{latest_reply.id}"
    end

    def latest_reply
      @latest_reply ||= subscribable.lounge_replies.reorder(created_at: :desc, id: :desc).first
    end
  end
end
