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
    attr_accessor :scope

    def build_scope
      self.scope = DemoEmail.latest
    end

    def apply_recipient_filter
      return filter_admin_by_recipient_email if user.admin? && recipient_email.present?
      return keep_all_admin_demo_emails if user.admin?

      filter_by_current_user_email
    end

    def filter_admin_by_recipient_email
      self.scope = scope.where(recipient_email: normalized_recipient_email)
    end

    def keep_all_admin_demo_emails
      scope
    end

    def filter_by_current_user_email
      self.scope = scope.where(recipient_email: user.email)
    end

    def apply_kind_filter
      return if kind.blank?

      self.scope = scope.where(kind: normalized_kind)
    end

    def apply_limit
      scope.limit(normalized_limit)
    end

    def normalized_recipient_email
      recipient_email.to_s.strip.downcase
    end

    def normalized_kind
      kind.to_s.strip
    end

    def normalized_limit
      requested_limit = limit.to_i
      requested_limit = DEFAULT_LIMIT if requested_limit <= 0

      [ requested_limit, MAX_LIMIT ].min
    end
  end
end
