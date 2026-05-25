module Media
  class AttachImagesService
    LIMITS = {
      Post => 5,
      LoungePost => 5,
      LoungeReply => 5,
      Message => 3
    }.freeze

    def initialize(record:, files:)
      @record = record
      @files = Array(files).compact
      @blobs = []
    end

    def call
      return record if files.empty?

      validate_image_count
      process_images
      attach_images

      record
    rescue StandardError
      purge_processed_blobs
      raise
    end

    private

    attr_reader :record, :files, :blobs

    def validate_image_count
      return if files.size <= max_images

      raise ValidationError.new(
        'Validation failed',
        details: { images: [ "can include at most #{max_images} images" ] }
      )
    end

    def max_images
      LIMITS.fetch(record.class)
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
