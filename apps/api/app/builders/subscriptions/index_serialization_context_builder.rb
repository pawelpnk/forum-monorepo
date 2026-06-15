module Subscriptions
  class IndexSerializationContextBuilder
    def initialize(subscriptions:, current_user:)
      @subscriptions = subscriptions
      @current_user = current_user
    end

    def call
      {
        unread_counts_by_subscription_id: unread_counts_by_subscription_id,
        last_target_urls_by_subscription_id: last_target_urls_by_subscription_id
      }
    end

    private

    attr_reader :subscriptions, :current_user

    def topic_subscriptions
      @topic_subscriptions ||= subscriptions.select { |subscription| subscription.subscribable_type == 'Topic' }
    end

    def lounge_post_subscriptions
      @lounge_post_subscriptions ||= subscriptions.select { |subscription| subscription.subscribable_type == 'LoungePost' }
    end

    def topic_ids
      @topic_ids ||= topic_subscriptions.map(&:subscribable_id)
    end

    def lounge_post_ids
      @lounge_post_ids ||= lounge_post_subscriptions.map(&:subscribable_id)
    end

    def unread_counts_by_subscription_id
      topic_counts = unread_topic_post_counts_by_topic_id
      lounge_counts = unread_lounge_reply_counts_by_lounge_post_id

      subscriptions.index_with do |subscription|
        case subscription.subscribable_type
        when 'Topic'
          topic_counts.fetch(subscription.subscribable_id, 0)
        when 'LoungePost'
          lounge_counts.fetch(subscription.subscribable_id, 0)
        else
          0
        end
      end
    end

    def unread_topic_post_counts_by_topic_id
      return {} if topic_subscriptions.empty?

      topic_subscriptions.each_with_object({}) do |subscription, counts|
        counts[subscription.subscribable_id] = Post
          .where(topic_id: subscription.subscribable_id)
          .where('created_at > ?', unread_cutoff(subscription))
          .count
      end
    end

    def unread_lounge_reply_counts_by_lounge_post_id
      return {} if lounge_post_subscriptions.empty?

      lounge_post_subscriptions.each_with_object({}) do |subscription, counts|
        counts[subscription.subscribable_id] = LoungeReply
          .where(lounge_post_id: subscription.subscribable_id)
          .where('created_at > ?', unread_cutoff(subscription))
          .count
      end
    end

    def last_target_urls_by_subscription_id
      latest_posts = latest_posts_by_topic_id
      latest_replies = latest_replies_by_lounge_post_id

      subscriptions.index_with do |subscription|
        case subscription.subscribable_type
        when 'Topic'
          latest_post = latest_posts[subscription.subscribable_id]
          latest_post ? Posts::TargetUrlBuilder.new(post: latest_post).call : "/topics/#{subscription.subscribable_id}/posts"
        when 'LoungePost'
          latest_reply = latest_replies[subscription.subscribable_id]
          latest_reply ? LoungePosts::TargetUrlBuilder.new(record: latest_reply).call : "/lounge/posts/#{subscription.subscribable_id}"
        else
          nil
        end
      end
    end

    def latest_posts_by_topic_id
      return {} if topic_ids.empty?

      Post
        .select('DISTINCT ON (topic_id) posts.*')
        .where(topic_id: topic_ids)
        .order(:topic_id, created_at: :desc, id: :desc)
        .index_by(&:topic_id)
    end

    def latest_replies_by_lounge_post_id
      return {} if lounge_post_ids.empty?

      LoungeReply
        .select('DISTINCT ON (lounge_post_id) lounge_replies.*')
        .where(lounge_post_id: lounge_post_ids)
        .order(:lounge_post_id, created_at: :desc, id: :desc)
        .index_by(&:lounge_post_id)
    end

    def unread_cutoff(subscription)
      subscription.last_seen_at || subscription.created_at || Time.current
    end
  end
end
