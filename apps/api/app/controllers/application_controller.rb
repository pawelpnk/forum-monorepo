class ApplicationController < ActionController::API
  include ActionController::Cookies
  include ErrorHandling
  include ApiResponses
  include Authentication
  include UserActivityTracking

  prepend_before_action :set_current_request_context

  private

  def set_current_request_context
    Current.request_id = request.request_id.presence || request.uuid
    Current.restriction_cache = {}
  end

  def serialize_as_hash(blueprint:, value:, options: {})
    blueprint.render_as_hash(value, options)
  end

  def set_refresh_token_cookie(token)
    cookie_settings = refresh_token_cookie_settings

    cookies.encrypted[:refresh_token] = {
      value: token,
      httponly: true,
      secure: cookie_settings[:secure],
      same_site: cookie_settings[:same_site],
      expires: 30.days.from_now
    }
  end

  def refresh_token_from_cookie
    cookies.encrypted[:refresh_token]
  end

  def clear_refresh_token_cookie
    cookies.delete(:refresh_token, **refresh_token_cookie_settings)
  end

  def render_authenticated_session(user, status: :ok)
    session_response = Auth::SessionResponseService.new(user: user).call

    set_refresh_token_cookie(session_response[:refresh_token])

    render_payload(
      {
        user: serialize_as_hash(blueprint: UserBlueprint, value: session_response[:user]),
        access_token: session_response[:access_token]
      },
      status: status
    )
  end

  def refresh_token_cookie_settings
    secure = refresh_token_cookie_secure?

    {
      secure: secure,
      same_site: refresh_token_cookie_same_site(secure)
    }
  end

  def refresh_token_cookie_secure?
    ActiveModel::Type::Boolean.new.cast(ENV.fetch('COOKIE_SECURE', Rails.env.production?.to_s))
  end

  def refresh_token_cookie_same_site(secure)
    same_site = ENV.fetch('COOKIE_SAME_SITE', 'lax').to_s.downcase.to_sym
    same_site = :lax unless %i[lax strict none].include?(same_site)

    same_site == :none && !secure ? :lax : same_site
  end
end
