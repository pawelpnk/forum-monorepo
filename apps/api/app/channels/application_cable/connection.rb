module ApplicationCable
  class Connection < ActionCable::Connection::Base
    identified_by :current_user

    def connect
      self.current_user = find_verified_user
    end

    private

    def find_verified_user
      user = current_user_from_token || current_user_from_refresh_session || reject_unauthorized_connection
      UserRestrictions::LoginGuardService.new(user: user).call

      user
    rescue ForbiddenError
      reject_unauthorized_connection
    end

    def current_user_from_token
      token = request.params[:token]
      return nil if token.blank?

      user_id = Auth::AccessTokenVerifierService.new(token).call
      user_id.present? ? User.find_by(id: user_id) : nil
    end

    def current_user_from_refresh_session
      refresh_token = cookies.encrypted[:refresh_token]
      user_session = refresh_token.present? ? Auth::SessionManagerFinderService.new(refresh_token).call : nil

      user_session&.user
    end
  end
end
