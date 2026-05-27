module Users
  class IdentityPayloadBuilder
    def initialize(user:, include_email: false, include_last_seen_at: false, include_restriction_status: false)
      @user = user
      @include_email = include_email
      @include_last_seen_at = include_last_seen_at
      @include_restriction_status = include_restriction_status
    end

    def call
      build_base_payload
      add_email
      add_avatar_url
      add_online
      add_last_seen_at
      add_restriction_status

      payload
    end

    private

    attr_reader :user, :payload

    def build_base_payload
      @payload = {
        id: user.id,
        username: user.username,
        role: user.role
      }
    end

    def add_email
      return unless include_email?

      payload[:email] = user.email
    end

    def add_avatar_url
      payload[:avatar_url] = Media::AvatarUrlBuilder.new(user: user).call
    end

    def add_online
      payload[:online] = user.online?
    end

    def add_last_seen_at
      return unless include_last_seen_at?

      payload[:last_seen_at] = user.last_seen_at
    end

    def add_restriction_status
      return unless include_restriction_status?

      payload[:restriction_status] = UserRestrictions::StatusBuilder.new(user: user).call
    end

    def include_email?
      @include_email
    end

    def include_last_seen_at?
      @include_last_seen_at
    end

    def include_restriction_status?
      @include_restriction_status
    end
  end
end
