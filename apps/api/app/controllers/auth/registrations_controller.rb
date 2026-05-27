module Auth
  class RegistrationsController < ApplicationController
    def create
      user = User.create!(sign_up_params)
      UserActivity::TouchLastSeenService.new(user: user).call

      session_data = Auth::SessionManagerCreatorService.new(user: user).call
      access_token = Auth::AccessTokenCreatorService.new(user: user).call

      set_refresh_token_cookie(session_data[:refresh_token])

      render_hash = {
        user: serialize_as_hash(blueprint: UserBlueprint, value: user),
        access_token: access_token
      }

      render_payload(render_hash, status: :created)
    end

    private

    def sign_up_params
      params.require(:user).permit(:email, :username, :password, :password_confirmation)
    end
  end
end
