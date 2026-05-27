module UserActivity
  class TouchLastSeenService
    def initialize(user:)
      @user = user
    end

    def call
      return user unless should_update_last_seen?

      update_last_seen

      user
    end

    private

    attr_reader :user

    def should_update_last_seen?
      user.last_seen_at.blank? || user.last_seen_at <= User::ONLINE_WINDOW.ago
    end

    def update_last_seen
      user.update_column(:last_seen_at, Time.current)
    end
  end
end
