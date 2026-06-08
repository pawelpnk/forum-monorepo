module UserRestrictions
  class RequestCache
    ACTIVE_RESTRICTIONS_BY_USER_ID = :active_restrictions_by_user_id
    STATUS_BY_USER_ID = :status_by_user_id

    class << self
      def fetch_active_restrictions(user, kind: nil)
        fetch_by_user_and_kind(ACTIVE_RESTRICTIONS_BY_USER_ID, user, kind) { yield }
      end

      def fetch_status(user)
        fetch_by_user(STATUS_BY_USER_ID, user) { yield }
      end

      def clear_user(user_or_id)
        user_id = cache_user_id(user_or_id)
        return if user_id.blank? || Current.request_id.blank?

        Current.restriction_cache.each_value do |bucket|
          bucket.delete(user_id) if bucket.respond_to?(:delete)
        end
      end

      private

      def fetch_by_user(bucket_name, user)
        return yield unless enabled_for?(user)

        bucket = Current.restriction_cache[bucket_name] ||= {}
        return bucket[user.id] if bucket.key?(user.id)

        bucket[user.id] = yield
      end

      def fetch_by_user_and_kind(bucket_name, user, kind)
        return yield unless enabled_for?(user)

        started_at = monotonic_time
        hit_logged = false
        bucket = Current.restriction_cache[bucket_name] ||= {}
        user_bucket = bucket[user.id] ||= {}
        kind_key = cache_kind(kind)
        if user_bucket.key?(kind_key)
          log_active_restrictions_fetch(
            bucket_name: bucket_name,
            user: user,
            kind_key: kind_key,
            hit: true,
            started_at: started_at
          )
          hit_logged = true

          return user_bucket[kind_key]
        end

        user_bucket[kind_key] = yield
      ensure
        if started_at && kind_key && !hit_logged
          log_active_restrictions_fetch(
            bucket_name: bucket_name,
            user: user,
            kind_key: kind_key,
            hit: false,
            started_at: started_at
          )
        end
      end

      def enabled_for?(user)
        user.present? && Current.request_id.present?
      end

      def cache_user_id(user_or_id)
        return user_or_id.id if user_or_id.respond_to?(:id)

        user_or_id
      end

      def cache_kind(kind)
        kind.presence || :all
      end

      def log_active_restrictions_fetch(bucket_name:, user:, kind_key:, hit:, started_at:)
        return unless debug_enabled?

        Rails.logger.info(
          '[RestrictionRequestCache] active_restrictions ' \
          "bucket=#{bucket_name} kind=#{kind_key} cache=#{hit ? 'hit' : 'miss'} " \
          "user_id=#{user.id} request_id=#{request_id_for_log} " \
          "duration_ms=#{duration_ms_since(started_at)}"
        )
      end

      def debug_enabled?
        Rails.env.development? ||
          ActiveModel::Type::Boolean.new.cast(ENV.fetch('RESTRICTION_GUARD_DEBUG', false))
      end

      def duration_ms_since(started_at)
        ((monotonic_time - started_at) * 1000).round(1)
      end

      def monotonic_time
        Process.clock_gettime(Process::CLOCK_MONOTONIC)
      end

      def request_id_for_log
        Current.request_id.presence || 'n/a'
      end
    end
  end
end
