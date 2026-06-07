class Current < ActiveSupport::CurrentAttributes
  attribute :request_id, :restriction_cache

  def restriction_cache
    super || (self.restriction_cache = {})
  end
end
