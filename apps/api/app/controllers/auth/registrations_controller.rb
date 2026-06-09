module Auth
  class RegistrationsController < ApplicationController
    def create
      user = User.create!(sign_up_params)
      UserActivity::TouchLastSeenService.new(user: user).call

      render_authenticated_session(user, status: :created)
    end

    private

    def sign_up_params
      params.require(:user).permit(:email, :username, :password, :password_confirmation)
    end
  end
end
