module TwoFactor
  class ResendsController < ApplicationController
    def create
      challenge = EmailTwoFactor::ResendChallengeService.new(
        challenge_token: resend_params[:challenge_token]
      ).call

      render_payload(
        {
          challenge_token: resend_params[:challenge_token],
          expires_at: challenge.expires_at
        }
      )
    end

    private

    def resend_params
      params.require(:two_factor).permit(:challenge_token)
    end
  end
end
