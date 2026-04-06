module Auth
  class SessionManagerRevokerService
    def initialize(user_session)
      @user_session = user_session
    end

    def call
      user_session.update!(revoked_at: Time.current)
    end

    private

    attr_reader :user_session
  end
end
