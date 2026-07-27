module UserRestrictions
  class ActiveQuery
    def initialize(user:, kind: nil)
      @user = user
      @kind = kind
    end

    def call
      return UserRestriction.none if user.blank?

      build_scope
      apply_active_filter
      apply_kind_filter
      apply_order

      scope
    end

    private

    attr_reader :user, :kind
    attr_accessor :scope

    def build_scope
      self.scope = user.user_restrictions
    end

    def apply_active_filter
      self.scope = scope.active
    end

    def apply_kind_filter
      return if kind.blank?

      self.scope = scope.where(kind: kind)
    end

    def apply_order
      self.scope = scope.order(created_at: :desc, id: :desc)
    end
  end
end
