module FilePackages
  class BuildArchiveService
    def initialize(file_package_id:, encrypted_password: nil)
      @file_package_id = file_package_id
      @encrypted_password = encrypted_password
    end

    def call
      find_file_package
      resolve_password
      mark_processing
      build_archive
      mark_ready
      deliver_password_email
    rescue ActiveRecord::RecordNotFound
      nil
    rescue StandardError => error
      handle_failure(error)
    end

    private

    attr_reader :file_package_id, :encrypted_password, :file_package, :password

    def find_file_package
      @file_package = FilePackage.includes(:user).find(file_package_id)
    end

    def resolve_password
      @password = FilePackages::ArchivePasswordResolver.new(
        encrypted_password: encrypted_password
      ).call
    end

    def mark_processing
      file_package.update!(
        status: FilePackage::PROCESSING_STATUS,
        failure_message: nil
      )
    end

    def build_archive
      FilePackages::ArchiveBuilderService.new(
        file_package: file_package,
        password: password
      ).call
    end

    def mark_ready
      file_package.update!(
        status: FilePackage::READY_STATUS,
        failure_message: nil
      )
    end

    def deliver_password_email
      FilePackages::ArchivePasswordEmailService.new(
        file_package: file_package,
        password: password
      ).call
    end

    def handle_failure(error)
      FilePackages::BuildFailureService.new(
        file_package: file_package,
        error: error
      ).call

      Rails.logger.error("File package build failed: #{error.class}: #{error.message}")
    end
  end
end
