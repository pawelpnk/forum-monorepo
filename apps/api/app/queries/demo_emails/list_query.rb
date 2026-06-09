module DemoEmails
  class ListQuery
    DEFAULT_LIMIT = 50
    MAX_LIMIT = 50

    def initialize(user:, recipient_email: nil, kind: nil, limit: DEFAULT_LIMIT)
      @user = user
      @recipient_email = recipient_email
      @kind = kind
      @limit = limit
    end

    def call
      build_scope
      apply_recipient_filter
      apply_kind_filter
      apply_limit
    end

    private

    attr_reader :user, :recipient_email, :kind, :limit

    def build_scope
      @scope = DemoEmail.latest
    end

    def apply_recipient_filter
      @scope =
        if user.admin? && recipient_email.present?
          @scope.where(recipient_email: recipient_email.to_s.strip.downcase)
        elsif user.admin?
          @scope
        else
          @scope.where(recipient_email: user.email)
        end
    end

    def apply_kind_filter
      @scope = @scope.where(kind: kind.to_s.strip) if kind.present?
    end

    def apply_limit
      @scope.limit(normalized_limit)
    end

    def normalized_limit
      requested_limit = limit.to_i
      requested_limit = DEFAULT_LIMIT if requested_limit <= 0

      [ requested_limit, MAX_LIMIT ].min
    end
  end
end
