module Subscriptions
  class ItemBuilder
    def initialize(subscription:, context: {})
      @subscription = subscription
      @record = subscription.subscribable
      @context = context
    end

    def call
      ensure_supported!
      payload_response
    end

    private

    attr_reader :subscription, :record, :context

    def ensure_supported!
      return if correct_type?

      raise ArgumentError, "Unsupported subscribable: #{record.class.name}"
    end

    def correct_type?
      record.is_a?(Topic) || record.is_a?(LoungePost)
    end

    def payload_response
      {
        type: subscription.subscribable_type,
        id: record.id,
        title: title,
        excerpt: excerpt,
        url: url,
        subscribed_at: subscription.created_at,
        unread_count: unread_count,
        last_target_url: last_target_url
      }
    end

    def title
      case record
      when Topic
        record.title
      when LoungePost
        "Lounge post by #{record.user.username}"
      end
    end

    def excerpt
      return nil if record.is_a?(Topic)

      record.body.truncate(160)
    end

    def url
      case record
      when Topic
        "/topics/#{record.id}/posts"
      when LoungePost
        LoungePosts::TargetUrlBuilder.new(record: record).call
      end
    end

    def unread_count
      counts = context[:unread_counts_by_subscription_id]
      counts ? counts.fetch(subscription, 0) : subscription.unread_count
    end

    def last_target_url
      urls = context[:last_target_urls_by_subscription_id]
      urls ? urls.fetch(subscription, nil) : subscription.last_target_url
    end
  end
end
