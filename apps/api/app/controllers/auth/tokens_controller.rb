module Auth
  class TokensController < ApplicationController
    def create
      refresh_token = refresh_token_from_cookie
      current_session = refresh_token.present? ? Auth::SessionManagerFinderService.new(refresh_token).call : nil

      if current_session.blank?
        clear_refresh_token_cookie

        return render_unauthorized(message: 'Invalid or expired session')
      end

      UserRestrictions::LoginGuardService.new(user: current_session.user).call

      rotated_session_data = Auth::SessionManagerRotaterService.new(current_session).call
      access_token = Auth::AccessTokenCreatorService.new(user: current_session.user).call

      set_refresh_token_cookie(rotated_session_data[:refresh_token])

      render_hash = {
        access_token: access_token,
        user: serialize_as_hash(blueprint: UserBlueprint, value: current_session.user)
      }

      render_payload(render_hash)
    end
  end
end
