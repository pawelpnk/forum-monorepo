module FilePackages
  class CreateForm
    def initialize(user:, name:, files:, password:, public_access:)
      @user = user
      @name = FilePackage.sanitize_filename(name, fallback: '')
      @files = Array(files).compact.reject(&:blank?)
      @password = password.to_s
      @public_access = parse_public_access(public_access)
    end

    attr_reader :user, :name, :files, :password, :public_access

    def validate!
      return if errors.empty?

      raise ValidationError.new('File package is invalid', details: errors)
    end

    def total_file_size
      @total_file_size ||= files.sum do |file|
        file.respond_to?(:size) ? file.size.to_i : 0
      end
    end

    private

    def errors
      @errors ||= build_errors
    end

    def build_errors
      {}.tap do |errors|
        errors[:name] = [ "can't be blank" ] if name.blank?
        errors[:files] = [ 'must include at least one file' ] if files.empty?
        errors[:files] = [ 'exceed the 30 MB total size limit' ] if total_file_size > FilePackage::MAX_SOURCE_FILES_BYTE_SIZE
        errors[:public_access] = [ 'must be true or false' ] if public_access.nil?
        errors[:base] = [ "You can create at most #{FilePackage::MAX_PACKAGES_PER_USER} packages" ] if package_limit_reached?
      end
    end

    def package_limit_reached?
      user.file_packages.count >= FilePackage::MAX_PACKAGES_PER_USER
    end

    def parse_public_access(value)
      case value
      when true, 'true', '1', 1
        true
      when false, 'false', '0', 0
        false
      end
    end
  end
end
