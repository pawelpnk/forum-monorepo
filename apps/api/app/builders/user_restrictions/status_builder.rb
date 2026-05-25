module UserRestrictions
  class StatusBuilder
    def initialize(user:)
      @user = user
    end

    def call
      find_active_restrictions
      build_payload
    end

    private

    attr_reader :user, :active_restrictions

    def find_active_restrictions
      @active_restrictions = UserRestrictions::ActiveQuery.new(user: user).call.includes(:moderator, :revoked_by).to_a
    end

    def build_payload
      {
        login_ban: serialized_login_ban,
        posting_bans: serialized_posting_bans,
        blocked_areas: blocked_areas
      }
    end

    def serialized_login_ban
      login_ban = active_restrictions.find { |restriction| restriction.kind == UserRestriction::LOGIN_BAN }
      return nil unless login_ban

      serialize_restriction(login_ban)
    end

    def serialized_posting_bans
      active_restrictions
        .select { |restriction| restriction.kind == UserRestriction::POSTING_BAN }
        .map { |restriction| serialize_restriction(restriction) }
    end

    def blocked_areas
      active_restrictions
        .select { |restriction| restriction.kind == UserRestriction::POSTING_BAN }
        .flat_map(&:blocked_areas)
        .uniq
    end

    def serialize_restriction(restriction)
      UserRestrictionBlueprint.render_as_hash(restriction)
    end
  end
end
