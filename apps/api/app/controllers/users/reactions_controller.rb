module Users
  class ReactionsController < ApplicationController
    before_action :authenticate_user!

    def update
      response_payload = Users::Reactions::UpdateResponseService.new(
        current_user: current_user,
        username: params[:username],
        kind: reaction_params[:kind]
      ).call

      render_payload(response_payload)
    end

    private

    def reaction_params
      params.require(:reaction).permit(:kind)
    end
  end
end
