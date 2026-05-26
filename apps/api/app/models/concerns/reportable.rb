module Reportable
  extend ActiveSupport::Concern

  def reportable_by?(user)
    user.present? && user != self.user
  end
end
