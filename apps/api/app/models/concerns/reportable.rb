module Reportable
  extend ActiveSupport::Concern

  def reportable_by?(user)
    user.present? && user.id != user_id
  end
end
