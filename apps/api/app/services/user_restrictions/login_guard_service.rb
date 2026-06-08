module UserRestrictions
  class LoginGuardService
    SLOW_LOOKUP_EXPLAIN_THRESHOLD_MS = 100.0

    def initialize(user:)
      @user = user
    end

    def call
      started_at = monotonic_time
      result = 'allowed'
      request_call_count = increment_request_call_count

      log_start(request_call_count)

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
      log_finish(started_at, result, request_call_count)
    end

    private

    attr_reader :user, :login_ban, :active_restrictions

    def find_login_ban
      @login_ban = find_active_restrictions.first
    end

    def find_active_restrictions
      started_at = monotonic_time
      db_duration_ms = nil
      cache_duration_ms = nil
      cache_miss = false

      if active_restrictions
        cache_state = 'instance'
      else
        cache_started_at = monotonic_time
        @active_restrictions = UserRestrictions::RequestCache.fetch_active_restrictions(
          user,
          kind: UserRestriction::LOGIN_BAN
        ) do
          cache_miss = true
          relation = login_ban_relation
          db_started_at = monotonic_time
          restrictions = relation.to_a
          db_duration_ms = duration_ms_since(db_started_at)
          log_slow_login_ban_query(relation, db_duration_ms)
          restrictions
        end
        cache_duration_ms = duration_ms_since(cache_started_at)
        cache_state = cache_miss ? 'miss' : 'hit'
      end

      active_restrictions
    ensure
      log_active_restrictions_lookup(
        started_at: started_at,
        cache_duration_ms: cache_duration_ms,
        db_duration_ms: db_duration_ms,
        cache_state: cache_state
      ) if defined?(started_at)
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

    def log_start(request_call_count)
      return unless debug_enabled?

      Rails.logger.info(
        "[LoginGuardService] start user_id=#{user_id_for_log} request_id=#{request_id_for_log} " \
        "request_call_count=#{request_call_count_for_log(request_call_count)}"
      )
    end

    def log_finish(started_at, result, request_call_count)
      return unless debug_enabled?

      Rails.logger.info(
        "[LoginGuardService] finish user_id=#{user_id_for_log} " \
        "request_id=#{request_id_for_log} duration_ms=#{duration_ms_since(started_at)} " \
        "result=#{result} request_call_count=#{request_call_count_for_log(request_call_count)}"
      )
    end

    def log_active_restrictions_lookup(started_at:, cache_duration_ms:, db_duration_ms:, cache_state:)
      return unless debug_enabled?

      Rails.logger.info(
        "[LoginGuardService] active_restrictions_lookup user_id=#{user_id_for_log} " \
        "request_id=#{request_id_for_log} kind=#{UserRestriction::LOGIN_BAN} " \
        "cache=#{cache_state || 'unknown'} total_duration_ms=#{duration_ms_since(started_at)} " \
        "cache_duration_ms=#{duration_ms_for_log(cache_duration_ms)} " \
        "db_duration_ms=#{duration_ms_for_log(db_duration_ms)}"
      )
    end

    def log_slow_login_ban_query(relation, db_duration_ms)
      return unless debug_enabled?
      return if db_duration_ms < SLOW_LOOKUP_EXPLAIN_THRESHOLD_MS

      Rails.logger.warn(
        "[LoginGuardService] slow_login_ban_query user_id=#{user_id_for_log} " \
        "request_id=#{request_id_for_log} duration_ms=#{db_duration_ms} sql=#{relation.to_sql}"
      )
      Rails.logger.warn(
        "[LoginGuardService] slow_login_ban_query_explain user_id=#{user_id_for_log} " \
        "request_id=#{request_id_for_log}\n#{explain_login_ban_query(relation)}"
      )
    end

    def explain_login_ban_query(relation)
      relation.explain
    rescue StandardError => exception
      "EXPLAIN unavailable: #{exception.class}: #{exception.message}"
    end

    def increment_request_call_count
      return nil if user.blank? || Current.request_id.blank?

      bucket = Current.restriction_cache[:login_guard_call_count_by_user_id] ||= {}
      bucket[user.id] = bucket.fetch(user.id, 0) + 1
    end

    def monotonic_time
      Process.clock_gettime(Process::CLOCK_MONOTONIC)
    end

    def duration_ms_since(started_at)
      ((monotonic_time - started_at) * 1000).round(1)
    end

    def duration_ms_for_log(duration_ms)
      duration_ms.nil? ? 'n/a' : duration_ms
    end

    def user_id_for_log
      user&.id || 'nil'
    end

    def request_id_for_log
      Current.request_id.presence || 'n/a'
    end

    def request_call_count_for_log(request_call_count)
      request_call_count || 'n/a'
    end

    def debug_enabled?
      Rails.env.development? ||
        ActiveModel::Type::Boolean.new.cast(ENV.fetch('RESTRICTION_GUARD_DEBUG', false))
    end
  end
end
