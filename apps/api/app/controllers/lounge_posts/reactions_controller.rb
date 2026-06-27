module LoungePosts
  class ReactionsController < ApplicationController
    before_action :authenticate_user!, only: :update

    def index
      render_payload(
        LoungePosts::Reactions::IndexPayloadResponseBuilder.new(
          lounge_post_id: params[:lounge_post_id] || params[:id]
        ).call
      )
    end

    def update
      updated_lounge_post = LoungePosts::Reactions::UpdateService.new(
        user: current_user,
        lounge_post_id: params[:lounge_post_id] || params[:id],
        kind: reaction_params[:kind]
      ).call

      render_payload(
        {
          lounge_post: serialize_as_hash(
            blueprint: LoungePostBlueprint,
            value: updated_lounge_post,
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
