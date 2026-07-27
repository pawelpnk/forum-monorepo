module Auth
  class DestroySessionService
    def initialize(refresh_token:)
      @refresh_token = refresh_token
    end

    def call
      return false if refresh_token.blank?
      return false if user_session.blank?

      revoke_session
      true
    end

    private

    attr_reader :refresh_token

    def user_session
      @user_session ||= Auth::SessionManagerFinderService.new(refresh_token).call
    end

    def revoke_session
      Auth::SessionManagerRevokerService.new(user_session).call
    end
  end
end
