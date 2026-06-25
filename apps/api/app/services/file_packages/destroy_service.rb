module FilePackages
  class DestroyService
    def initialize(file_package:)
      @file_package = file_package
    end

    def call
      purge_attachments
      file_package.destroy!
    end

    private

    attr_reader :file_package

    def purge_attachments
      file_package.archive.purge if file_package.archive.attached?
      file_package.source_files.each(&:purge)
    end
  end
end
