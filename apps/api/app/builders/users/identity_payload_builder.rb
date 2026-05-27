module Users
  class IdentityPayloadBuilder
    def initialize(user:, include_email: false, include_last_seen_at: false, include_restriction_status: false)
      @user = user
      @include_email = include_email
      @include_last_seen_at = include_last_seen_at
      @include_restriction_status = include_restriction_status
    end

    def call
      {
        **base_payload,
        **add_email,
        **add_last_seen_at,
        **add_restriction_status
      }
    end

    private

    attr_reader :user, :include_email, :include_last_seen_at, :include_restriction_status

    def base_payload
      {
        id: user.id,
        username: user.username,
        role: user.role,
        avatar_url: avatar_url,
        online: user.online?
      }
    end

    def avatar_url
      Media::AvatarUrlBuilder.new(user: user).call
    end

    def add_email
      return {} unless include_email

      { email: user.email }
    end

    def add_last_seen_at
      return {} unless include_last_seen_at

      { last_seen_at: user.last_seen_at }
    end

    def add_restriction_status
      return {} unless include_restriction_status

      { restriction_status: UserRestrictions::StatusBuilder.new(user: user).call }
    end
  end
end
