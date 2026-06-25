module FilePackages
  class OwnershipValidator
    def initialize(file_package:, user:)
      @file_package = file_package
      @user = user
    end

    def call
      return if file_package.user_id == user.id

      raise ForbiddenError, 'You can only manage your own packages'
    end

    private

    attr_reader :file_package, :user
  end
end
