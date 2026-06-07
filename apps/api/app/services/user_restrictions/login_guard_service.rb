module UserRestrictions
  class LoginGuardService
    def initialize(user:)
      @user = user
    end

    def call
      started_at = monotonic_time
      result = 'allowed'

      log_start

      if user.blank?
        result = 'no_user'

        return
      end

      find_login_ban
      if login_ban
        result = 'blocked'
        raise_account_banned_error!
      end
    rescue ForbiddenError
      raise
    rescue StandardError
      result = 'error'
      raise
    ensure
      log_finish(started_at, result)
    end

    private

    attr_reader :user, :login_ban, :active_restrictions

    def find_login_ban
      @login_ban = find_active_restrictions.first
    end

    def find_active_restrictions
      @active_restrictions ||= UserRestrictions::RequestCache.fetch_active_restrictions(
        user,
        kind: UserRestriction::LOGIN_BAN
      ) do
        UserRestrictions::ActiveQuery.new(
          user: user,
          kind: UserRestriction::LOGIN_BAN
        ).call.limit(1).to_a
      end
    end

    def raise_account_banned_error!
      raise ForbiddenError.new(
        'Your account is banned',
        code: 'account_banned',
        details: UserRestrictions::ErrorDetailsBuilder.new(restriction: login_ban).call
      )
    end

    def log_start
      return unless Rails.env.development?

      Rails.logger.info(
        "[LoginGuardService] start user_id=#{user_id_for_log} request_id=#{request_id_for_log}"
      )
    end

    def log_finish(started_at, result)
      return unless Rails.env.development?

      duration_ms = ((monotonic_time - started_at) * 1000).round(1)
      Rails.logger.info(
        "[LoginGuardService] finish user_id=#{user_id_for_log} " \
        "request_id=#{request_id_for_log} duration_ms=#{duration_ms} result=#{result}"
      )
    end

    def monotonic_time
      Process.clock_gettime(Process::CLOCK_MONOTONIC)
    end

    def user_id_for_log
      user&.id || 'nil'
    end

    def request_id_for_log
      Current.request_id.presence || 'n/a'
    end
  end
end
