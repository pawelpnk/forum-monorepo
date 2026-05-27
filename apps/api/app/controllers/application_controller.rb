class ApplicationController < ActionController::API
  include ActionController::Cookies
  include ErrorHandling
  include ApiResponses
  include Authentication
  include UserActivityTracking

  private

  def serialize_as_hash(blueprint:, value:, options: {})
    blueprint.render_as_hash(value, options)
  end

  def set_refresh_token_cookie(token)
    cookies.encrypted[:refresh_token] = {
      value: token,
      httponly: true,
      secure: Rails.env.production?,
      same_site: :lax,
      expires: 30.days.from_now
    }
  end

  def refresh_token_from_cookie
    cookies.encrypted[:refresh_token]
  end

  def clear_refresh_token_cookie
    cookies.delete(:refresh_token)
  end
end
