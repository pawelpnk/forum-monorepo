module Auth
  class SessionsController < ApplicationController
    def create
      session_response = Auth::CreateSessionService.new(
        email: params[:email],
        password: params[:password],
        refresh_token: refresh_token_from_cookie
      ).call

      case session_response[:status]
      when Auth::CreateSessionService::INVALID_CREDENTIALS
        render_unauthorized(code: 'invalid_credentials', message: 'Invalid email or password')
      when Auth::CreateSessionService::TWO_FACTOR_REQUIRED
        clear_refresh_token_cookie

        render_payload(session_response[:payload])
      when Auth::CreateSessionService::AUTHENTICATED
        render_authenticated_session(session_response[:user])
      end
    end

    def destroy
      session_destroyed = Auth::DestroySessionService.new(refresh_token: refresh_token_from_cookie).call

      clear_refresh_token_cookie

      return render_unauthorized(message: 'Invalid or expired session') unless session_destroyed

      render_no_content
    end
  end
end
