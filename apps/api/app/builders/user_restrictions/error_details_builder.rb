module UserRestrictions
  class ErrorDetailsBuilder
    def initialize(restriction:)
      @restriction = restriction
    end

    def call
      {
        kind: restriction.kind,
        reason: restriction.reason,
        expires_at: restriction.expires_at,
        permanent: restriction.permanent?
      }.merge(blocked_areas_payload)
    end

    private

    attr_reader :restriction

    def blocked_areas_payload
      return {} unless restriction.kind == UserRestriction::POSTING_BAN

      { blocked_areas: restriction.blocked_areas }
    end
  end
end
