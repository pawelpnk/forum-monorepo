module Authentication
  extend ActiveSupport::Concern

  private

  def current_user
    @current_user ||= begin
      current_user_from_bearer_token || current_user_from_refresh_session
    end
  end

  def authenticate_user!
    return if current_user.present?

    render_unauthorized(message: 'You need to sign in first')
  end

  def bearer_token
    authorization_header = request.headers['Authorization']
    return nil if authorization_header.blank?

    scheme, token = authorization_header.split(' ', 2)
    return nil unless scheme == 'Bearer'

    token
  end

  def current_user_from_bearer_token
    token = bearer_token
    user_id = token.present? ? Auth::AccessTokenVerifierService.new(token).call : nil
    user_id.present? ? User.find_by(id: user_id) : nil
  end

  def current_user_from_refresh_session
    refresh_token = respond_to?(:refresh_token_from_cookie, true) ? refresh_token_from_cookie : nil
    user_session = refresh_token.present? ? Auth::SessionManagerFinderService.new(refresh_token).call : nil

    user_session&.user
  end
end
