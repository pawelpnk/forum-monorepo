module Subscriptions
  class LastTargetUrlsContextBuilder
    TOPIC_SUBSCRIBABLE_TYPE = 'Topic'
    LOUNGE_POST_SUBSCRIBABLE_TYPE = 'LoungePost'
    private_constant :TOPIC_SUBSCRIBABLE_TYPE, :LOUNGE_POST_SUBSCRIBABLE_TYPE

    def initialize(subscriptions:)
      @subscriptions = subscriptions
    end

    def call
      fetch_latest_targets
      build_context
    end

    private

    attr_reader :subscriptions, :latest_posts_by_topic_id, :latest_replies_by_lounge_post_id

    def fetch_latest_targets
      @latest_posts_by_topic_id = Subscriptions::LatestPostsByTopicIdQuery.new(
        topic_ids: topic_ids
      ).call

      @latest_replies_by_lounge_post_id = Subscriptions::LatestRepliesByLoungePostIdQuery.new(
        lounge_post_ids: lounge_post_ids
      ).call
    end

    def build_context
      subscriptions.index_with do |subscription|
        target_url_for(subscription)
      end
    end

    def target_url_for(subscription)
      case subscription.subscribable_type
      when TOPIC_SUBSCRIBABLE_TYPE
        topic_target_url(subscription)
      when LOUNGE_POST_SUBSCRIBABLE_TYPE
        lounge_post_target_url(subscription)
      else
        nil
      end
    end

    def topic_target_url(subscription)
      latest_post = latest_posts_by_topic_id[subscription.subscribable_id]

      return Posts::TargetUrlBuilder.new(post: latest_post).call if latest_post

      topic_posts_url(subscription.subscribable_id)
    end

    def lounge_post_target_url(subscription)
      latest_reply = latest_replies_by_lounge_post_id[subscription.subscribable_id]

      return LoungePosts::TargetUrlBuilder.new(record: latest_reply).call if latest_reply

      lounge_post_url(subscription.subscribable_id)
    end

    def topic_ids
      @topic_ids ||= topic_subscriptions.map(&:subscribable_id)
    end

    def lounge_post_ids
      @lounge_post_ids ||= lounge_post_subscriptions.map(&:subscribable_id)
    end

    def topic_subscriptions
      @topic_subscriptions ||= subscriptions.select do |subscription|
        subscription.subscribable_type == TOPIC_SUBSCRIBABLE_TYPE
      end
    end

    def lounge_post_subscriptions
      @lounge_post_subscriptions ||= subscriptions.select do |subscription|
        subscription.subscribable_type == LOUNGE_POST_SUBSCRIBABLE_TYPE
      end
    end

    def topic_posts_url(topic_id)
      "/topics/#{topic_id}/posts"
    end

    def lounge_post_url(lounge_post_id)
      "/lounge/posts/#{lounge_post_id}"
    end
  end
end
