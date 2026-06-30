module FilePackages
  class CreateService
    def initialize(user:, name:, files:, password:, public_access:)
      @form = FilePackages::CreateForm.new(
        user: user,
        name: name,
        files: files,
        password: password,
        public_access: public_access
      )
      @source_blobs = []
    end

    def call
      validate_form
      create_source_blobs
      create_file_package
      enqueue_build_job

      file_package
    rescue StandardError
      purge_source_blobs unless file_package&.persisted?
      raise
    end

    private

    attr_reader :form, :source_blobs, :file_package

    def validate_form
      form.validate!
    end

    def create_source_blobs
      @source_blobs = FilePackages::CreateSourceBlobsService.new(
        files: form.files
      ).call
    end

    def create_file_package
      @file_package = form.user.file_packages.build(
        name: form.name,
        status: FilePackage::PENDING_STATUS,
        public_access: form.public_access,
        source_files_byte_size: form.total_file_size
      )
      file_package.source_files.attach(source_blobs)
      file_package.save!
    end

    def enqueue_build_job
      FilePackages::BuildArchiveJob.perform_async(
        file_package.id,
        FilePackages::PasswordPayloadEncryptor.encrypt(form.password.presence)
      )
    end

    def purge_source_blobs
      source_blobs.each(&:purge)
    end
  end
end
