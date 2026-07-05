module FilePackages
  class ArchiveSourceFilesValidator
    def initialize(file_package:)
      @file_package = file_package
    end

    def call
      return if file_package.source_files.attached?

      raise ValidationError.new(
        'File package is invalid',
        details: { files: [ 'must include at least one file' ] }
      )
    end

    private

    attr_reader :file_package
  end
end
