module UserActivityTracking
  extend ActiveSupport::Concern

  included do
    before_action :track_user_activity
  end

  private

  def track_user_activity
    return unless current_user
    return unless account_access_allowed?

    UserActivity::TouchLastSeenService.new(user: current_user).call
  end
end
