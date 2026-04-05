module Auth
  class TokensController < ApplicationController
    def create
      refresh_token = refresh_token_from_cookie
      current_session = refresh_token.present? ? Auth::SessionManagerService.find_active_by_refresh_token(refresh_token) : nil

      unless current_session
        clear_refresh_token_cookie

        return render json: {
          error: error_schema(
            code: "unauthorized",
            message: "Invalid or expired session",
            details: {}
          )
        }, status: :unauthorized
      end

      rotated_session_data = Auth::SessionManagerService.rotate!(user_session: current_session)
      access_token = Auth::AccessTokenService.issue(user: current_session.user)

      set_refresh_token_cookie(rotated_session_data[:refresh_token])

      render json: {
        access_token: access_token,
        user: serialize_as_hash(blueprint: UserBlueprint, value: current_session.user)
      }, status: :ok
    end
  end
end
