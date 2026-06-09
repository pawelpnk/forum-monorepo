module UserRestrictions
  module LoginGuardCache
    CACHE_TTL = 30.seconds
    KEY_PREFIX = 'user_restrictions/login_guard/login_ban'.freeze

    module_function

    def fetch(user)
      Rails.cache.fetch(cache_key(user), expires_in: CACHE_TTL) do
        yield
      end
    end

    def clear(user_or_id)
      Rails.cache.delete(cache_key(user_or_id))
    end

    def cache_key(user_or_id)
      user_id = user_or_id.respond_to?(:id) ? user_or_id.id : user_or_id

      "#{KEY_PREFIX}/#{user_id}"
    end
  end
end
