module LoungePosts
  class RepliesController < ApplicationController
    before_action :authenticate_user!, except: :index
    before_action -> { enforce_posting_allowed!(UserRestriction::LOUNGE_AREA) }, only: [ :create, :update ]

    def index
      replies = LoungePosts::RepliesQuery.new(lounge_post: lounge_post).call

      render_payload(
        {
          replies: serialize_as_hash(
            blueprint: LoungeReplyBlueprint,
            value: replies,
            options: serialization_options
          )
        }
      )
    end

    def create
      lounge_reply = nil

      LoungeReply.transaction do
        lounge_reply = lounge_post.lounge_replies.create!(lounge_reply_body_params.merge(user: current_user))
        Media::AttachImagesService.new(record: lounge_reply, files: image_files).call
      end

      render_payload(
        {
          lounge_reply: serialize_as_hash(
            blueprint: LoungeReplyBlueprint,
            value: lounge_reply,
            options: serialization_options
          )
        },
        status: :created
      )
    end

    def update
      return render_forbidden(message: 'You cannot edit this lounge reply') unless lounge_reply.editable_by?(current_user)

      lounge_reply.update!(lounge_reply_body_params)

      render_payload(
        {
          lounge_reply: serialize_as_hash(
            blueprint: LoungeReplyBlueprint,
            value: lounge_reply,
            options: serialization_options
          )
        }
      )
    end

    def destroy
      return render_forbidden(message: 'You cannot delete this lounge reply') unless lounge_reply.deletable_by?(current_user)

      lounge_reply.destroy!

      render_no_content
    end

    private

    def lounge_post
      @lounge_post ||= LoungePost.find(params[:lounge_post_id])
    end

    def lounge_reply
      @lounge_reply ||= lounge_post.lounge_replies.find(params[:id])
    end

    def lounge_reply_body_params
      params.require(:lounge_reply).permit(:body)
    end

    def image_files
      params.require(:lounge_reply).permit(images: [])[:images]
    end

    def serialization_options
      { current_user: current_user }
    end
  end
end
