module Authentication
  extend ActiveSupport::Concern

  private

  def current_user
    @current_user ||= begin
      current_user_from_bearer_token
    end
  end

  def authenticate_user!
    return render_unauthorized(message: 'You need to sign in first') if current_user.blank?
    return if account_access_allowed?

    render_account_banned_error
  end

  def authenticate_admin!
    authenticate_user!
    return if performed?
    return if current_user.admin?

    render_forbidden(message: 'You need to be an admin to do that')
  end

  def enforce_posting_allowed!(area)
    UserRestrictions::PostingGuardService.new(user: current_user, area: area).call
  end

  def bearer_token
    authorization_header = request.headers['Authorization']
    return params[:token] if authorization_header.blank?

    scheme, token = authorization_header.split(' ', 2)
    return params[:token] unless scheme == 'Bearer'

    token
  end

  def current_user_from_bearer_token
    token = bearer_token
    user_id = token.present? ? Auth::AccessTokenVerifierService.new(token).call : nil
    user_id.present? ? User.find_by(id: user_id) : nil
  end

  def account_access_allowed?
    @account_access_allowed_by_user_id ||= {}
    user_id = current_user&.id
    return @account_access_allowed_by_user_id[user_id] if @account_access_allowed_by_user_id.key?(user_id)

    UserRestrictions::LoginGuardService.new(user: current_user).call
    @account_access_allowed_by_user_id[user_id] = true
  rescue ForbiddenError => exception
    @account_banned_error = exception
    @account_access_allowed_by_user_id[user_id] = false
  end

  def render_account_banned_error
    render_forbidden_error(@account_banned_error)
  end
end
