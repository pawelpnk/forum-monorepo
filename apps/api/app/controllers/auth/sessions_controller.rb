module Auth
  class SessionsController < ApplicationController
    def create
      user = User.find_by(email: normalized_email)

      unless user&.authenticate(params[:password])
        return render json: {
          error: error_schema(
            code: "invalid_credentials",
            message: "Invalid email or password",
            details: {}
          )
        }, status: :unauthorized
      end

      session_data = Auth::SessionManagerService.create!(user: user)
      access_token = Auth::AccessTokenService.issue(user: user)

      set_refresh_token_cookie(session_data[:refresh_token])

      render json: {
        user: serialize_as_hash(blueprint: UserBlueprint, value: user),
        access_token: access_token
      }, status: :ok
    end

    def destroy
      refresh_token = refresh_token_from_cookie
      user_session = refresh_token.present? ? Auth::SessionManagerService.find_active_by_refresh_token(refresh_token) : nil

      unless user_session
        clear_refresh_token_cookie

        return render json: {
          error: error_schema(
            code: "unauthorized",
            message: "Invalid or expired session",
            details: {}
          )
        }, status: :unauthorized
      end

      Auth::SessionManagerService.revoke!(user_session: user_session)
      clear_refresh_token_cookie

      head :no_content
    end

    private

    def normalized_email
      params[:email].to_s.strip.downcase
    end
  end
end
