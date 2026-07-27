module Auth
  class TokensController < ApplicationController
    def create
      token_response = Auth::CreateTokenRefreshService.new(refresh_token: refresh_token_from_cookie).call

      unless token_response[:success]
        clear_refresh_token_cookie

        return render_unauthorized(message: 'Invalid or expired session')
      end

      set_refresh_token_cookie(token_response[:refresh_token])

      render_payload(
        {
          access_token: token_response[:access_token],
          expires_at: token_response[:expires_at].iso8601,
          user: serialize_as_hash(
            blueprint: UserBlueprint,
            value: token_response[:user]
          )
        }
      )
    end
  end
end
