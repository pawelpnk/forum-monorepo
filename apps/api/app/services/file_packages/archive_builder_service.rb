module FilePackages
  class ArchiveBuilderService
    ZIP_CONTENT_TYPE = 'application/zip'.freeze

    def initialize(file_package:, password:)
      @file_package = file_package
      @password = password
    end

    def call
      validate_source_files
      build_archive
      attach_archive
    end

    private

    attr_reader :file_package, :password, :archive_buffer

    def validate_source_files
      FilePackages::ArchiveSourceFilesValidator.new(
        file_package: file_package
      ).call
    end

    def build_archive
      @archive_buffer = FilePackages::ZipArchiveBuilder.new(
        file_package: file_package,
        password: password
      ).call
    end

    def attach_archive
      archive_buffer.rewind

      file_package.archive.attach(
        io: archive_buffer,
        filename: file_package.archive_filename,
        content_type: ZIP_CONTENT_TYPE
      )
    end
  end
end
