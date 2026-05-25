module Media
  class AvatarUrlBuilder
    include Rails.application.routes.url_helpers

    def initialize(user:)
      @user = user
    end

    def call
      return nil unless user.avatar.attached?

      Media::PublicUrlBuilder.new(path: avatar_path).call
    end

    private

    attr_reader :user

    def avatar_path
      rails_blob_path(user.avatar, only_path: true)
    end
  end
end
