module Media
  class AvatarUrlBuilder
    include Rails.application.routes.url_helpers

    PATH_PREFIX = '/api'

    def initialize(user:)
      @user = user
    end

    def call
      return nil unless user.avatar.attached?

      "#{PATH_PREFIX}#{rails_blob_path(user.avatar, only_path: true)}"
    end

    private

    attr_reader :user
  end
end
