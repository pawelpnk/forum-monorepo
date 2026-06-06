module TwoFactor
  class VerificationsController < ApplicationController
    def create
      user = EmailTwoFactor::VerifyLoginChallengeService.new(
        challenge_token: verify_params[:challenge_token],
        code: verify_params[:code]
      ).call

      UserRestrictions::LoginGuardService.new(user: user).call
      UserActivity::TouchLastSeenService.new(user: user).call

      render_authenticated_session(user)
    end

    private

    def verify_params
      params.require(:two_factor).permit(:challenge_token, :code)
    end
  end
end
