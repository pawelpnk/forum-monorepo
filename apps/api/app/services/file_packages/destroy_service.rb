module FilePackages
  class DestroyService
    def initialize(user:, id:)
      @user = user
      @id = id
    end

    def call
      find_file_package
      validate_ownership
      purge_attachments
      file_package.destroy!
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

    def purge_attachments
      file_package.archive.purge if file_package.archive.attached?
      file_package.source_files.each(&:purge)
    end
  end
end
