module Topics
  class CreateService
    def initialize(category:, user:, title:, body:, poll_params:)
      @category = category
      @user = user
      @title = title
      @body = body
      @poll_params = poll_params
    end

    def call
      validate_topic_creation

      Topic.transaction do
        create_topic
        create_initial_post
        create_poll
        create_subscription
      end

      topic
    end

    private

    attr_reader :category, :user, :title, :body, :poll_params, :topic, :post

    def validate_topic_creation
      Topics::CreateValidator.new(user: user).call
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
