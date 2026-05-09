module LoungePosts
  class ReactionsController < ApplicationController
    before_action :authenticate_user!, only: :update

    def update
      return render_forbidden(message: 'You cannot react to your own content') unless lounge_post.reactable_by?(current_user)

      Reactions::ToggleService.new(
        user: current_user,
        reactable: lounge_post,
        kind: reaction_params[:kind]
      ).call

      render_payload(
        {
          lounge_post: serialize_as_hash(
            blueprint: LoungePostBlueprint,
            value: lounge_post.reload,
            options: serialization_options
          )
        }
      )
    end

    private

    def lounge_post
      @lounge_post ||= LoungePost.find(params[:lounge_post_id])
    end

    def reaction_params
      params.require(:reaction).permit(:kind)
    end

    def serialization_options
      { current_user: current_user }
    end
  end
end
