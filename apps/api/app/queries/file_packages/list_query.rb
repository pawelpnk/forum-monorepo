module FilePackages
  class ListQuery
    def initialize(user:)
      @user = user
    end

    def call
      user.file_packages.with_attached_archive.latest
    end

    private

    attr_reader :user
  end
end
