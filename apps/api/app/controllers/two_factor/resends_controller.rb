module TwoFactor
  class ResendsController < ApplicationController
    def create
      response_payload = EmailTwoFactor::ResendChallengeService.new(
        challenge_token: resend_params[:challenge_token]
      ).call

      render_payload(response_payload)
    end

    private

    def resend_params
      params.require(:two_factor).permit(:challenge_token)
    end
  end
end
