module LoungePosts
  module Replies
    class ReactionsController < ApplicationController
      before_action :authenticate_user!, only: :update

      def index
        render_payload(
          {
            likes: Reactions::UsersByKindQuery.new(reactable: lounge_reply, kind: 'like').call,
            dislikes: Reactions::UsersByKindQuery.new(reactable: lounge_reply, kind: 'dislike').call
          }
        )
      end

      def update
        return render_forbidden(message: 'You cannot react to your own content') unless lounge_reply.reactable_by?(current_user)

        Reactions::ToggleService.new(
          user: current_user,
          reactable: lounge_reply,
          kind: reaction_params[:kind]
        ).call

        render_payload(
          {
            lounge_reply: serialize_as_hash(
              blueprint: LoungeReplyBlueprint,
              value: lounge_reply.reload,
              options: serialization_options
            )
          }
        )
      end

      private

      def lounge_post
        @lounge_post ||= LoungePost.find(params[:lounge_post_id])
      end

      def lounge_reply
        @lounge_reply ||= lounge_post.lounge_replies.find(reply_id_param)
      end

      def reaction_params
        params.require(:reaction).permit(:kind)
      end

      def serialization_options
        { current_user: current_user }
      end

      def reply_id_param
        params[:reply_id] || params[:id]
      end
    end
  end
end
