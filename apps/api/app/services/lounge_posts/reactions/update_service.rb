module LoungePosts
  module Reactions
    class UpdateService
      def initialize(user:, lounge_post_id:, kind:)
        @user = user
        @lounge_post_id = lounge_post_id
        @kind = kind
      end

      def call
        ensure_reactable!
        toggle_reaction

        lounge_post.reload
      end

      private

      attr_reader :user, :lounge_post_id, :kind

      def lounge_post
        @lounge_post ||= LoungePost.find(lounge_post_id)
      end

      def ensure_reactable!
        return if lounge_post.reactable_by?(user)

        raise ForbiddenError, 'You cannot react to your own content'
      end

      def toggle_reaction
        ::Reactions::ToggleService.new(
          user: user,
          reactable: lounge_post,
          kind: kind
        ).call
      end
    end
  end
end
