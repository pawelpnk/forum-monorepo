module Authentication
  extend ActiveSupport::Concern

  private

  def current_user
    @current_user ||= begin
      token = bearer_token
      user_id = token.present? ? Auth::AccessTokenService.user_id_from(token) : nil
      user_id.present? ? User.find_by(id: user_id) : nil
    end
  end

  def authenticate_user!
    return if current_user.present?

    render json: {
      error: error_schema(
        code: "unauthorized",
        message: "You need to sign in first",
        details: {}
      )
    }, status: :unauthorized
  end

  def bearer_token
    authorization_header = request.headers["Authorization"]
    return nil if authorization_header.blank?

    scheme, token = authorization_header.split(" ", 2)
    return nil unless scheme == "Bearer"

    token
  end
end
