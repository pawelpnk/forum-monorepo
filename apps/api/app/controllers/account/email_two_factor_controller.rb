module Account
  class EmailTwoFactorController < ApplicationController
    before_action :authenticate_user!

    def create
      challenge_response = EmailTwoFactor::CreateEnableChallengeResponseService.new(user: current_user).call

      render_payload(challenge_response)
    end

    def confirm
      user = EmailTwoFactor::ConfirmEnableService.new(
        user: current_user,
        challenge_token: confirm_params[:challenge_token],
        code: confirm_params[:code]
      ).call

      render_payload({ user: serialize_as_hash(blueprint: UserBlueprint, value: user) })
    end

    def destroy
      user = EmailTwoFactor::DisableService.new(
        user: current_user,
        password: disable_params[:password]
      ).call

      render_payload({ user: serialize_as_hash(blueprint: UserBlueprint, value: user) })
    end

    private

    def confirm_params
      params.require(:two_factor).permit(:challenge_token, :code)
    end

    def disable_params
      params.require(:two_factor).permit(:password)
    end
  end
end
