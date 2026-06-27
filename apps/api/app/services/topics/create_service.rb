module Topics
  class CreateService
    DAILY_TOPIC_LIMIT_MESSAGE = 'Daily topic limit reached'.freeze
    SUBSCRIPTION_LIMIT_MESSAGE = 'Subscription limit reached. Unfollow something before creating a new thread.'.freeze

    def initialize(category:, user:, title:, body:, poll_params:)
      @category = category
      @user = user
      @title = title
      @body = body
      @poll_params = poll_params
    end

    def call
      ensure_daily_topic_limit!
      ensure_subscription_limit!
      create_topic_with_initial_post
    end

    private

    attr_reader :category, :user, :title, :body, :poll_params, :topic, :post

    def ensure_daily_topic_limit!
      return if user.can_create_topic_today?

      raise ForbiddenError, DAILY_TOPIC_LIMIT_MESSAGE
    end

    def ensure_subscription_limit!
      return unless Subscription.limit_reached?(user, 'Topic')

      raise ForbiddenError, SUBSCRIPTION_LIMIT_MESSAGE
    end

    def create_topic_with_initial_post
      Topic.transaction do
        create_topic
        create_initial_post
        create_poll
        create_subscription
      end

      topic
    end

    def create_topic
      @topic = category.topics.create!(
        title: title,
        user: user
      )
    end

    def create_initial_post
      @post = topic.posts.create!(
        body: body,
        user: user
      )
    end

    def create_poll
      Polls::CreateForPollableService.new(
        pollable: post,
        poll_params: poll_params
      ).call
    end

    def create_subscription
      user.subscriptions.create!(
        subscribable: topic,
        last_seen_at: Time.current
      )
    end
  end
end
