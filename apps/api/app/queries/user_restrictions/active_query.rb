module UserRestrictions
  class ActiveQuery
    def initialize(user:, kind: nil)
      @user = user
      @kind = kind
    end

    def call
      return UserRestriction.none if user.blank?

      scope = UserRestriction.where(user_id: user.id).active
      scope = scope.where(kind: kind) if kind.present?
      scope.order(created_at: :desc)
    end

    private

    attr_reader :user, :kind
  end
end
