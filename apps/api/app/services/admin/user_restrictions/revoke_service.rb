module Admin
  module UserRestrictions
    class RevokeService
      def initialize(moderator:, restriction_id:)
        @moderator = moderator
        @restriction_id = restriction_id
      end

      def call
        find_restriction
        return restriction if restriction.revoked?

        revoke_restriction
        clear_login_cache

        restriction
      end

      private

      attr_reader :moderator, :restriction_id, :restriction

      def find_restriction
        @restriction = ::UserRestriction.find(restriction_id)
      end

      def revoke_restriction
        restriction.update!(
          revoked_at: Time.current,
          revoked_by: moderator
        )
      end

      def clear_login_cache
        ::UserRestrictions::LoginGuardCache.clear(restriction.user_id)
      end
    end
  end
end
