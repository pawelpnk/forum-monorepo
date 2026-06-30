module FilePackages
  class CreateSourceBlobsService
    DEFAULT_CONTENT_TYPE = 'application/octet-stream'.freeze

    def initialize(files:)
      @files = files
      @source_blobs = []
    end

    def call
      create_source_blobs

      source_blobs
    rescue StandardError
      purge_source_blobs
      raise
    end

    private

    attr_reader :files, :source_blobs

    def create_source_blobs
      files.each_with_index do |file, index|
        source_blobs << create_source_blob(file, index)
      end
    end

    def create_source_blob(file, index)
      rewind_file(file)

      ActiveStorage::Blob.create_and_upload!(
        io: upload_io(file),
        filename: sanitized_upload_filename(file, index),
        content_type: upload_content_type(file),
        identify: false
      )
    end

    def rewind_file(file)
      return unless file.respond_to?(:tempfile)
      return unless file.tempfile.respond_to?(:rewind)

      file.tempfile.rewind
    end

    def upload_io(file)
      return file.tempfile if file.respond_to?(:tempfile)

      file
    end

    def sanitized_upload_filename(file, index)
      original_filename = file.respond_to?(:original_filename) ? file.original_filename : nil

      FilePackage.sanitize_filename(
        original_filename,
        fallback: "file-#{index + 1}"
      )
    end

    def upload_content_type(file)
      return file.content_type if file.respond_to?(:content_type)

      DEFAULT_CONTENT_TYPE
    end

    def purge_source_blobs
      source_blobs.each(&:purge)
    end
  end
end
