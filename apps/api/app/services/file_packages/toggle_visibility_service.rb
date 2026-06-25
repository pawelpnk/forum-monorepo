module FilePackages
  class ToggleVisibilityService
    def initialize(user:, id:, public_access:)
      @user = user
      @id = id
      @public_access_value = public_access
    end

    def call
      find_file_package
      validate_ownership
      parse_public_access
      validate_public_access
      update_public_access

      file_package
    end

    private

    attr_reader :user, :id, :public_access_value, :file_package, :public_access

    def find_file_package
      @file_package = FilePackage.find(id)
    end

    def validate_ownership
      FilePackages::OwnershipValidator.new(
        file_package: file_package,
        user: user
      ).call
    end

    def parse_public_access
      @public_access =
        case public_access_value
        when true, 'true', '1', 1
          true
        when false, 'false', '0', 0
          false
        end
    end

    def validate_public_access
      return unless public_access.nil?

      raise ValidationError.new(
        'File package is invalid',
        details: { public_access: [ 'must be true or false' ] }
      )
    end

    def update_public_access
      file_package.update!(public_access: public_access)
    end
  end
end
