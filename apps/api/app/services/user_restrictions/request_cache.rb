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

        bucket = Current.restriction_cache[bucket_name] ||= {}
        user_bucket = bucket[user.id] ||= {}
        kind_key = cache_kind(kind)
        return user_bucket[kind_key] if user_bucket.key?(kind_key)

        user_bucket[kind_key] = yield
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
    end
  end
end
