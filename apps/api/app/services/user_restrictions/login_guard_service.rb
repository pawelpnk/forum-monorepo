module UserRestrictions
  class LoginGuardService
    def initialize(user:)
      @user = user
    end

    def call
      find_login_ban
      raise_account_banned_error! if login_ban
    end

    private

    attr_reader :user, :login_ban

    def find_login_ban
      @login_ban = UserRestrictions::ActiveQuery.new(
        user: user,
        kind: UserRestriction::LOGIN_BAN
      ).call.first
    end

    def raise_account_banned_error!
      raise ForbiddenError.new(
        'Your account is banned',
        code: 'account_banned',
        details: UserRestrictions::ErrorDetailsBuilder.new(restriction: login_ban).call
      )
    end
  end
end
