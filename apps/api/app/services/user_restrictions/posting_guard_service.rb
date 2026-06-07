module UserRestrictions
  class PostingGuardService
    def initialize(user:, area:)
      @user = user
      @area = area.to_s
    end

    def call
      find_blocking_restriction
      raise_posting_restricted_error! if restriction
    end

    private

    attr_reader :user, :area, :restriction

    def find_blocking_restriction
      @restriction = active_restrictions.find do |active_restriction|
        active_restriction.kind == UserRestriction::POSTING_BAN &&
          active_restriction.blocked_areas.include?(area)
      end
    end

    def active_restrictions
      UserRestrictions::RequestCache.fetch_active_restrictions(
        user,
        kind: UserRestriction::POSTING_BAN
      ) do
        UserRestrictions::ActiveQuery.new(
          user: user,
          kind: UserRestriction::POSTING_BAN
        ).call.to_a
      end
    end

    def raise_posting_restricted_error!
      raise ForbiddenError.new(
        'You are temporarily restricted from posting',
        code: 'posting_restricted',
        details: UserRestrictions::ErrorDetailsBuilder.new(restriction: restriction).call
      )
    end
  end
end
