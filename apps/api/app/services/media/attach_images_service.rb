module Media
  class AttachImagesService
    def initialize(record:, files:)
      @record = record
      @files = Array(files).compact
      @blobs = []
    end

    def call
      return record if files.empty?

      validate_images
      process_images
      attach_images

      record
    rescue StandardError
      purge_processed_blobs

      raise
    end

    private

    attr_reader :record, :files, :blobs

    def validate_images
      Media::AttachImagesValidator.new(
        record: record,
        files: files
      ).call
    end

    def process_images
      files.each do |file|
        blobs << Media::ProcessAttachmentImageService.new(file: file).call
      end
    end

    def attach_images
      record.images.attach(blobs)
    end

    def purge_processed_blobs
      blobs.each(&:purge)
    end
  end
end
