module Auth
  class RegistrationsController < ApplicationController
    def create
      user = User.create!(sign_up_params)

      session_data = Auth::SessionManagerService.create!(user: user)
      access_token = Auth::AccessTokenService.issue(user: user)

      set_refresh_token_cookie(session_data[:refresh_token])

      render json: {
        user: serialize_as_hash(blueprint: UserBlueprint, value: user),
        access_token: access_token
      }, status: :created
    end

    private

    def sign_up_params
      params.require(:user).permit(:email, :username, :password, :password_confirmation)
    end
  end
end
