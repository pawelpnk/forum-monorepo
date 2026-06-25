module FilePackages
  class CreateService
    def initialize(user:, name:, files:, password:, public_access:)
      @user = user
      @name = name
      @files = Array(files).compact.reject(&:blank?)
      @password = password.to_s
      @public_access_value = public_access
      @source_blobs = []
    end

    def call
      normalize_name
      parse_public_access
      validate_inputs
      create_source_blobs
      create_file_package
      enqueue_build_job

      file_package
    rescue StandardError
      purge_source_blobs unless file_package&.persisted?
      raise
    end

    private

    attr_reader :user,
                :name,
                :files,
                :password,
                :public_access_value,
                :source_blobs,
                :public_access,
                :file_package

    def normalize_name
      @name = FilePackage.sanitize_filename(name, fallback: '')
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

    def validate_inputs
      errors = {}
      errors[:name] = [ "can't be blank" ] if name.blank?
      errors[:files] = [ 'must include at least one file' ] if files.empty?
      errors[:files] = [ 'exceed the 30 MB total size limit' ] if total_file_size > FilePackage::MAX_SOURCE_FILES_BYTE_SIZE
      errors[:public_access] = [ 'must be true or false' ] if public_access.nil?
      errors[:base] = [ "You can create at most #{FilePackage::MAX_PACKAGES_PER_USER} packages" ] if package_limit_reached?

      return if errors.empty?

      raise ValidationError.new('File package is invalid', details: errors)
    end

    def package_limit_reached?
      user.file_packages.count >= FilePackage::MAX_PACKAGES_PER_USER
    end

    def total_file_size
      @total_file_size ||= files.sum { |file| file.respond_to?(:size) ? file.size.to_i : 0 }
    end

    def create_source_blobs
      files.each_with_index do |file, index|
        source_blobs << create_source_blob(file, index)
      end
    end

    def create_source_blob(file, index)
      file.tempfile.rewind if file.respond_to?(:tempfile) && file.tempfile.respond_to?(:rewind)

      ActiveStorage::Blob.create_and_upload!(
        io: upload_io(file),
        filename: sanitized_upload_filename(file, index),
        content_type: file.respond_to?(:content_type) ? file.content_type : 'application/octet-stream',
        identify: false
      )
    end

    def upload_io(file)
      return file.tempfile if file.respond_to?(:tempfile)

      file
    end

    def sanitized_upload_filename(file, index)
      original_filename = file.respond_to?(:original_filename) ? file.original_filename : nil

      FilePackage.sanitize_filename(original_filename, fallback: "file-#{index + 1}")
    end

    def create_file_package
      @file_package = user.file_packages.build(
        name: name,
        status: FilePackage::PENDING_STATUS,
        public_access: public_access,
        source_files_byte_size: total_file_size
      )
      file_package.source_files.attach(source_blobs)
      file_package.save!
    end

    def enqueue_build_job
      FilePackages::BuildArchiveJob.perform_async(
        file_package.id,
        PasswordPayloadEncryptor.encrypt(password.presence)
      )
    end

    def purge_source_blobs
      source_blobs.each(&:purge)
    end
  end
end
