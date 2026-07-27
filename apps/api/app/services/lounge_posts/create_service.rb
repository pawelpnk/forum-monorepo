module LoungePosts
  class CreateService
    SUBSCRIPTION_LIMIT_MESSAGE = 'Subscription limit reached. Unfollow something before creating a new thread.'.freeze

    def initialize(current_user:, attributes:, poll_params:, image_files:)
      @current_user = current_user
      @attributes = attributes
      @poll_params = poll_params
      @image_files = image_files
    end

    def call
      validate_subscription_limit

      LoungePost.transaction do
        create_lounge_post
        create_poll
        attach_images
        create_subscription
      end

      lounge_post
    end

    private

    attr_reader :current_user, :attributes, :poll_params, :image_files, :lounge_post

    def validate_subscription_limit
      return unless Subscription.limit_reached?(current_user, 'LoungePost')

      raise ForbiddenError, SUBSCRIPTION_LIMIT_MESSAGE
    end

    def create_lounge_post
      @lounge_post = current_user.lounge_posts.create!(attributes)
    end

    def create_poll
      Polls::CreateForPollableService.new(
        pollable: lounge_post,
        poll_params: poll_params
      ).call
    end

    def attach_images
      Media::AttachImagesService.new(record: lounge_post, files: image_files).call
    end

    def create_subscription
      current_user.subscriptions.create!(
        subscribable: lounge_post,
        last_seen_at: Time.current
      )
    end
  end
end
