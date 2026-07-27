module LoungePosts
  module Replies
    class UpdateService
      def initialize(user:, lounge_post_id:, id:, attributes:)
        @user = user
        @lounge_post_id = lounge_post_id
        @id = id
        @attributes = attributes
      end

      def call
        ensure_editable!
        update_reply

        lounge_reply
      end

      private

      attr_reader :user, :lounge_post_id, :id, :attributes

      def lounge_reply
        @lounge_reply ||= LoungeReply.find_by!(
          id: id,
          lounge_post_id: lounge_post_id
        )
      end

      def ensure_editable!
        return if lounge_reply.editable_by?(user)

        raise ForbiddenError, 'You cannot edit this lounge reply'
      end

      def update_reply
        lounge_reply.update!(attributes)
      end
    end
  end
end
