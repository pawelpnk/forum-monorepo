require 'image_processing/mini_magick'

module Media
  class ProcessAttachmentImageService
    MAX_SIZE = 10.megabytes
    MAX_DIMENSION = 1400
    JPEG_QUALITY = 82

    def initialize(file:)
      @file = file
    end

    def call
      validate_file
      process_image
      find_processed_dimensions
      create_blob

      blob
    ensure
      cleanup_processed_file
    end

    private

    attr_reader :file, :processed_file, :width, :height, :blob

    def validate_file
      Media::ImageFileValidator.new(
        file: file,
        max_size: MAX_SIZE,
        attribute: :images
      ).call
    end

    def process_image
      @processed_file = ImageProcessing::MiniMagick
                        .source(file.tempfile.path)
                        .resize_to_limit(MAX_DIMENSION, MAX_DIMENSION)
                        .convert('jpg')
                        .saver(strip: true, quality: JPEG_QUALITY)
                        .call
    end

    def find_processed_dimensions
      image = MiniMagick::Image.open(processed_file.path)

      @width = image.width
      @height = image.height
    end

    def create_blob
      File.open(processed_file.path, 'rb') do |io|
        @blob = ActiveStorage::Blob.create_and_upload!(
          io: io,
          filename: filename,
          content_type: 'image/jpeg',
          metadata: { width: width, height: height }
        )
      end
    end

    def filename
      "image-#{SecureRandom.hex(12)}.jpg"
    end

    def cleanup_processed_file
      return unless processed_file

      processed_file.close unless processed_file.closed?
      processed_file.unlink
    rescue StandardError
      nil
    end
  end
end
