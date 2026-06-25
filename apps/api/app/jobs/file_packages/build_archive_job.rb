module FilePackages
  class BuildArchiveJob
    include Sidekiq::Job

    def perform(file_package_id, encrypted_password = nil)
      FilePackages::BuildArchiveService.new(
        file_package_id: file_package_id,
        encrypted_password: encrypted_password
      ).call
    end
  end
end
