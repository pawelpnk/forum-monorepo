module Auth
  class SessionsController < ApplicationController
    def create
      user = User.find_by(email: normalized_email)

      unless user&.authenticate(params[:password])
        return render_unauthorized(code: 'invalid_credentials', message: 'Invalid email or password')
      end

      UserRestrictions::LoginGuardService.new(user: user).call
      UserActivity::TouchLastSeenService.new(user: user).call

      session_data = Auth::SessionManagerCreatorService.new(user: user).call
      access_token = Auth::AccessTokenCreatorService.new(user: user).call

      set_refresh_token_cookie(session_data[:refresh_token])

      render_hash = {
        user: serialize_as_hash(blueprint: UserBlueprint, value: user),
        access_token: access_token
      }

      render_payload(render_hash)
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
  end
end
