module UserRestrictions
  class RequestCache
    ACTIVE_RESTRICTIONS_BY_USER_ID = :active_restrictions_by_user_id
    STATUS_BY_USER_ID = :status_by_user_id

    class << self
      def fetch_active_restrictions(user)
        fetch(ACTIVE_RESTRICTIONS_BY_USER_ID, user) { yield }
      end

      def fetch_status(user)
        fetch(STATUS_BY_USER_ID, user) { yield }
      end

      def clear_user(user_or_id)
        user_id = cache_user_id(user_or_id)
        return if user_id.blank? || Current.request_id.blank?

        Current.restriction_cache.each_value do |bucket|
          bucket.delete(user_id) if bucket.respond_to?(:delete)
        end
      end

      private

      def fetch(bucket_name, user)
        return yield unless enabled_for?(user)

        bucket = Current.restriction_cache[bucket_name] ||= {}
        return bucket[user.id] if bucket.key?(user.id)

        bucket[user.id] = yield
      end

      def enabled_for?(user)
        user.present? && Current.request_id.present?
      end

      def cache_user_id(user_or_id)
        return user_or_id.id if user_or_id.respond_to?(:id)

        user_or_id
      end
    end
  end
end
