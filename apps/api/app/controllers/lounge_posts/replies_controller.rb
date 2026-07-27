module LoungePosts
  class RepliesController < ApplicationController
    before_action :authenticate_user!, except: :index
    before_action -> { enforce_posting_allowed!(UserRestriction::LOUNGE_AREA) }, only: [ :create, :update ]

    def index
      replies = LoungePosts::RepliesQuery.new(
        lounge_post_id: params[:lounge_post_id]
      ).call.to_a

      render_payload(
        {
          replies: serialize_as_hash(
            blueprint: LoungeReplyBlueprint,
            value: replies,
            options: replies_serialization_options(replies)
          )
        }
      )
    end

    def create
      lounge_reply = LoungePosts::Replies::CreateService.new(
        user: current_user,
        lounge_post_id: params[:lounge_post_id],
        attributes: lounge_reply_body_params,
        image_files: image_files
      ).call

      render_payload(
        {
          lounge_reply: serialize_as_hash(
            blueprint: LoungeReplyBlueprint,
            value: lounge_reply,
            options: replies_serialization_options([ lounge_reply ])
          )
        },
        status: :created
      )
    end

    def update
      lounge_reply = LoungePosts::Replies::UpdateService.new(
        user: current_user,
        lounge_post_id: params[:lounge_post_id],
        id: params[:id],
        attributes: lounge_reply_body_params
      ).call

      render_payload(
        {
          lounge_reply: serialize_as_hash(
            blueprint: LoungeReplyBlueprint,
            value: lounge_reply,
            options: replies_serialization_options([ lounge_reply ])
          )
        }
      )
    end

    def destroy
      LoungePosts::Replies::DestroyService.new(
        user: current_user,
        lounge_post_id: params[:lounge_post_id],
        id: params[:id]
      ).call

      render_no_content
    end

    private

    def lounge_reply_body_params
      params.require(:lounge_reply).permit(:body)
    end

    def image_files
      params.require(:lounge_reply).permit(images: [])[:images]
    end

    def replies_serialization_options(replies)
      serialization_options.merge(
        LoungePosts::RepliesSerializationContextBuilder.new(
          replies: replies,
          current_user: current_user
        ).call
      )
    end
  end
end
