require 'image_processing/mini_magick'

module Media
  class ProcessAvatarService
    MAX_SIZE = 5.megabytes
    AVATAR_SIZE = 256
    JPEG_QUALITY = 84

    def initialize(user:, file:, crop_params: {})
      @user = user
      @file = file
      @crop_params = crop_params || {}
    end

    def call
      validate_file
      load_source_image
      validate_crop
      normalize_crop
      process_image
      create_blob
      attach_avatar

      user
    rescue StandardError
      purge_blob

      raise
    ensure
      cleanup_processed_file
    end

    private

    attr_reader :user, :file, :crop_params, :source_image, :crop, :processed_file, :blob

    def validate_file
      Media::ImageFileValidator.new(
        file: file,
        max_size: MAX_SIZE,
        attribute: :avatar
      ).call
    end

    def load_source_image
      @source_image = MiniMagick::Image.open(file.tempfile.path)
    end

    def normalize_crop
      @crop = nil
      return unless Media::AvatarCropValidator::CROP_KEYS.any? { |key| crop_params[key].present? }

      @crop = {
        x: crop_params[:crop_x].to_f,
        y: crop_params[:crop_y].to_f,
        width: crop_params[:crop_width].to_f,
        height: crop_params[:crop_height].to_f
      }
    end

    def validate_crop
      Media::AvatarCropValidator.new(
        crop_params: crop_params,
        source_image: source_image
      ).call
    end

    def process_image
      pipeline = ImageProcessing::MiniMagick.source(file.tempfile.path)
      pipeline = pipeline.crop(crop_geometry) if crop.present?

      @processed_file = pipeline
                        .resize_to_fill(AVATAR_SIZE, AVATAR_SIZE)
                        .convert('jpg')
                        .saver(strip: true, quality: JPEG_QUALITY)
                        .call
    end

    def crop_geometry
      "#{crop[:width].round}x#{crop[:height].round}+#{crop[:x].round}+#{crop[:y].round}"
    end

    def create_blob
      File.open(processed_file.path, 'rb') do |io|
        @blob = ActiveStorage::Blob.create_and_upload!(
          io: io,
          filename: filename,
          content_type: 'image/jpeg',
          metadata: { width: AVATAR_SIZE, height: AVATAR_SIZE }
        )
      end
    end

    def attach_avatar
      user.avatar.purge if user.avatar.attached?
      user.avatar.attach(blob)
    end

    def filename
      "avatar-#{user.id}-#{SecureRandom.hex(8)}.jpg"
    end

    def cleanup_processed_file
      return unless processed_file

      processed_file.close unless processed_file.closed?
      processed_file.unlink
    rescue StandardError
      nil
    end

    def purge_blob
      blob&.purge
    rescue StandardError
      nil
    end
  end
end
