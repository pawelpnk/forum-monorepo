module Users
  class ReactionsController < ApplicationController
    before_action :authenticate_user!

    def update
      show_payload = Users::Reactions::UpdateService.new(
        current_user: current_user,
        username: params[:username],
        kind: reaction_params[:kind]
      ).call

      render_payload(
        {
          user: serialize_as_hash(
            blueprint: PublicUserBlueprint,
            value: show_payload[:user],
            options: serialization_options
          ),
          stats: show_payload[:stats],
          recent_topics: show_payload[:recent_topics],
          recent_posts: show_payload[:recent_posts]
        }
      )
    end

    private

    def reaction_params
      params.require(:reaction).permit(:kind)
    end
  end
end
