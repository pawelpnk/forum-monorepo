module LoungePosts
  module Replies
    class DestroyService
      def initialize(user:, lounge_post_id:, id:)
        @user = user
        @lounge_post_id = lounge_post_id
        @id = id
      end

      def call
        ensure_deletable!
        lounge_reply.destroy!
      end

      private

      attr_reader :user, :lounge_post_id, :id

      def lounge_reply
        @lounge_reply ||= LoungeReply.find_by!(
          id: id,
          lounge_post_id: lounge_post_id
        )
      end

      def ensure_deletable!
        return if lounge_reply.deletable_by?(user)

        raise ForbiddenError, 'You cannot delete this lounge reply'
      end
    end
  end
end
