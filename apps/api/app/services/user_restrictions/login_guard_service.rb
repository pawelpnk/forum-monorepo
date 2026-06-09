module UserRestrictions
  class LoginGuardService
    def initialize(user:)
      @user = user
    end

    def call
      return if user.blank?

      find_login_ban
      raise_account_banned_error! if login_ban
    end

    private

    attr_reader :user, :login_ban

    def find_login_ban
      @login_ban = UserRestrictions::LoginGuardCache.fetch(user) do
        login_ban_relation.first
      end
    end

    def login_ban_relation
      UserRestrictions::ActiveQuery.new(
        user: user,
        kind: UserRestriction::LOGIN_BAN
      ).call.limit(1)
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
