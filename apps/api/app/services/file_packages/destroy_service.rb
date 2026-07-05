module FilePackages
  class DestroyService
    def initialize(user:, id:)
      @user = user
      @id = id
    end

    def call
      find_file_package
      validate_ownership
      purge_archive
      purge_source_files
      destroy_file_package
    end

    private

    attr_reader :user, :id, :file_package

    def find_file_package
      @file_package = FilePackage.find(id)
    end

    def validate_ownership
      FilePackages::OwnershipValidator.new(
        file_package: file_package,
        user: user
      ).call
    end

    def purge_archive
      file_package.archive.purge if file_package.archive.attached?
    end

    def purge_source_files
      file_package.source_files.each(&:purge)
    end

    def destroy_file_package
      file_package.destroy!
    end
  end
end
