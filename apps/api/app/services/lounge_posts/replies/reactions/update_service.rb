module LoungePosts
  module Replies
    module Reactions
      class UpdateService
        def initialize(user:, lounge_post_id:, lounge_reply_id:, kind:)
          @user = user
          @lounge_post_id = lounge_post_id
          @lounge_reply_id = lounge_reply_id
          @kind = kind
        end

        def call
          ensure_reactable!
          toggle_reaction

          lounge_reply.reload
        end

        private

        attr_reader :user, :lounge_post_id, :lounge_reply_id, :kind

        def ensure_reactable!
          return if lounge_reply.reactable_by?(user)

          raise ForbiddenError, 'You cannot react to your own content'
        end

        def lounge_reply
          @lounge_reply ||= LoungeReply.find_by!(
            id: lounge_reply_id,
            lounge_post_id: lounge_post_id
          )
        end

        def toggle_reaction
          ::Reactions::ToggleService.new(
            user: user,
            reactable: lounge_reply,
            kind: kind
          ).call
        end
      end
    end
  end
end
