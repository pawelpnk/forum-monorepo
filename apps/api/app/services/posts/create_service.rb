module Posts
  class CreateService
    def initialize(user:, topic_id:, attributes:, poll_params:, image_files:)
      @user = user
      @topic_id = topic_id
      @attributes = attributes
      @poll_params = poll_params
      @image_files = image_files
    end

    def call
      create_post_with_poll_and_images

      post
    end

    private

    attr_reader :user, :topic_id, :attributes, :poll_params, :image_files, :post

    def topic
      @topic ||= Topic.find(topic_id)
    end

    def create_post_with_poll_and_images
      Post.transaction do
        create_post
        create_poll
        attach_images
      end
    end

    def create_post
      @post = topic.posts.create!(attributes.merge(user: user))
    end

    def create_poll
      Polls::CreateForPollableService.new(
        pollable: post,
        poll_params: poll_params
      ).call
    end

    def attach_images
      Media::AttachImagesService.new(record: post, files: image_files).call
    end
  end
end
