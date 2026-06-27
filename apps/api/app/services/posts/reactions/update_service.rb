module Posts
  module Reactions
    class UpdateService
      def initialize(user:, topic_id:, post_id:, kind:)
        @user = user
        @topic_id = topic_id
        @post_id = post_id
        @kind = kind
      end

      def call
        ensure_reactable!
        toggle_reaction

        post
      end

      private

      attr_reader :user, :topic_id, :post_id, :kind

      def ensure_reactable!
        return if post.reactable_by?(user)

        raise ForbiddenError, 'You cannot react to your own post'
      end

      def post
        @post ||= Post.find_by!(id: post_id, topic_id: topic_id)
      end

      def toggle_reaction
        ::Reactions::ToggleService.new(user: user, reactable: post, kind: kind).call
      end
    end
  end
end
