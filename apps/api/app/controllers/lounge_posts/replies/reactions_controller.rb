module LoungePosts
  module Replies
    class ReactionsController < ApplicationController
      before_action :authenticate_user!, only: :update

      def index
        render_payload(
          LoungePosts::Replies::Reactions::IndexPayloadResponseBuilder.new(
            lounge_post_id: params[:lounge_post_id],
            lounge_reply_id: params[:reply_id] || params[:id]
          ).call
        )
      end

      def update
        updated_lounge_reply = LoungePosts::Replies::Reactions::UpdateService.new(
          user: current_user,
          lounge_post_id: params[:lounge_post_id],
          lounge_reply_id: params[:reply_id] || params[:id],
          kind: reaction_params[:kind]
        ).call

        render_payload(
          {
            lounge_reply: serialize_as_hash(
              blueprint: LoungeReplyBlueprint,
              value: updated_lounge_reply,
              options: serialization_options
            )
          }
        )
      end

      private

      def reaction_params
        params.require(:reaction).permit(:kind)
      end
    end
  end
end
