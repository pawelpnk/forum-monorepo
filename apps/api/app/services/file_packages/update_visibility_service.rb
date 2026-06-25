module FilePackages
  class UpdateVisibilityService
    def initialize(file_package:, public_access:)
      @file_package = file_package
      @public_access_value = public_access
    end

    def call
      parse_public_access
      validate_public_access
      update_public_access

      file_package
    end

    private

    attr_reader :file_package, :public_access_value, :public_access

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
