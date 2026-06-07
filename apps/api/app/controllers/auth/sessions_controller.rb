module Auth
  class SessionsController < ApplicationController
    def create
      user = User.find_by(email: normalized_email)

      unless user&.authenticate(params[:password])
        return render_unauthorized(code: 'invalid_credentials', message: 'Invalid email or password')
      end

      UserRestrictions::LoginGuardService.new(user: user).call

      return render_two_factor_challenge(user) if user.email_two_factor_enabled?

      UserActivity::TouchLastSeenService.new(user: user).call
      render_authenticated_session(user)
    end

    def destroy
      refresh_token = refresh_token_from_cookie
      user_session = refresh_token.present? ? Auth::SessionManagerFinderService.new(refresh_token).call : nil

      if user_session.blank?
        clear_refresh_token_cookie

        return render_unauthorized(message: 'Invalid or expired session')
      end

      Auth::SessionManagerRevokerService.new(user_session).call
      clear_refresh_token_cookie

      render_no_content
    end

    private

    def normalized_email
      params[:email].to_s.strip.downcase
    end

    def render_two_factor_challenge(user)
      revoke_existing_refresh_session

      challenge_response = EmailTwoFactor::CreateChallengeService.new(
        user: user,
        kind: EmailTwoFactor::CreateChallengeService::LOGIN_KIND
      ).call

      render_payload(
        {
          two_factor_required: true,
          challenge_token: challenge_response[:challenge_token],
          expires_at: challenge_response[:challenge].expires_at
        }
      )
    end

    def revoke_existing_refresh_session
      refresh_token = refresh_token_from_cookie
      user_session = refresh_token.present? ? Auth::SessionManagerFinderService.new(refresh_token).call : nil

      Auth::SessionManagerRevokerService.new(user_session).call if user_session.present?
      clear_refresh_token_cookie
    end
  end
end
