module LoungePosts
  class ReactionsController < ApplicationController
    before_action :authenticate_user!, only: :update

    def index
      render_payload(
        {
          likes: reaction_users_for('like'),
          dislikes: reaction_users_for('dislike')
        }
      )
    end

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
      @lounge_post ||= LoungePost.find(lounge_post_id_param)
    end

    def reaction_params
      params.require(:reaction).permit(:kind)
    end

    def serialization_options
      { current_user: current_user }
    end

    def lounge_post_id_param
      params[:lounge_post_id] || params[:id]
    end

    def reaction_users_for(kind)
      lounge_post.reactions
                 .where(kind: kind)
                 .joins(:user)
                 .order('users.username ASC')
                 .pluck('users.id', 'users.username')
                 .map { |id, username| { id: id, username: username } }
    end
  end
end
