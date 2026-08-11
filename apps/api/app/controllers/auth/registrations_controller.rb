module Auth
  class RegistrationsController < ApplicationController
    def create
      user = Auth::CreateRegistrationService.new(user_params: sign_up_params).call

      render_authenticated_session(user, status: :created)
    end

    private

    def sign_up_params
      params.require(:user).permit(:email, :username, :password, :password_confirmation, :terms_accepted)
    end
  end
end
