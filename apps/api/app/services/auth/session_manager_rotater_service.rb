module Auth
  class SessionManagerRotaterService
    def initialize(user_session)
      @user_session = user_session
    end

    def call
      revoke!
      create!
    end

    private

    attr_reader :user_session

    def revoke!
      Auth::SessionManagerRevokerService.new(user_session).call
    end

    def create!
      Auth::SessionManagerCreatorService.new(user: user_session.user).call
    end
  end
end
