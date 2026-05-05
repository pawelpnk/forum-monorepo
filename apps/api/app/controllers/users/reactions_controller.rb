module Users
  class ReactionsController < ApplicationController
    before_action :authenticate_user!

    def update
      return render_forbidden(message: 'You cannot react to yourself') unless profile_user.reactable_by?(current_user)

      Reactions::ToggleService.new(
        user: current_user,
        reactable: profile_user,
        kind: reaction_params[:kind]
      ).call

      render_payload(
        Users::PublicProfileBuilder.new(
          user: profile_user.reload,
          current_user: current_user
        ).call
      )
    end

    private

    def profile_user
      @profile_user ||= User.find_by!(username: params[:username])
    end

    def reaction_params
      params.require(:reaction).permit(:kind)
    end
  end
end
