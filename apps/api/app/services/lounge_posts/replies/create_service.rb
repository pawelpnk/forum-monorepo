module LoungePosts
  module Replies
    class CreateService
      def initialize(user:, lounge_post_id:, attributes:, image_files:)
        @user = user
        @lounge_post_id = lounge_post_id
        @attributes = attributes
        @image_files = image_files
      end

      def call
        find_lounge_post
        create_reply_with_images

        lounge_reply
      end

      private

      attr_reader :user, :lounge_post_id, :attributes, :image_files, :lounge_post, :lounge_reply

      def find_lounge_post
        @lounge_post = LoungePost.find(lounge_post_id)
      end

      def create_reply_with_images
        LoungeReply.transaction do
          create_reply
          attach_images
        end
      end

      def create_reply
        @lounge_reply = lounge_post.lounge_replies.create!(attributes.merge(user: user))
      end

      def attach_images
        Media::AttachImagesService.new(record: lounge_reply, files: image_files).call
      end
    end
  end
end
