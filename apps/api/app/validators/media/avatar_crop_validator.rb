module Media
  class AvatarCropValidator
    CROP_KEYS = %i[crop_x crop_y crop_width crop_height].freeze

    def initialize(crop_params:, source_image:)
      @crop_params = crop_params || {}
      @source_image = source_image
    end

    def call
      return if crop_not_requested?

      validate_all_crop_params_present
      validate_crop_in_bounds
    end

    private

    attr_reader :crop_params, :source_image

    def crop_not_requested?
      CROP_KEYS.none? { |key| crop_params[key].present? }
    end

    def validate_all_crop_params_present
      return if all_crop_params_present?

      raise_invalid_crop
    end

    def all_crop_params_present?
      CROP_KEYS.all? { |key| crop_params[key].present? }
    end

    def validate_crop_in_bounds
      return if crop_in_bounds?

      raise_invalid_crop
    end

    def crop_in_bounds?
      crop[:x] >= 0 &&
        crop[:y] >= 0 &&
        crop[:width] > 0 &&
        crop[:height] > 0 &&
        crop[:x] + crop[:width] <= source_image.width &&
        crop[:y] + crop[:height] <= source_image.height
    end

    def crop
      @crop ||= {
        x: crop_params[:crop_x].to_f,
        y: crop_params[:crop_y].to_f,
        width: crop_params[:crop_width].to_f,
        height: crop_params[:crop_height].to_f
      }
    end

    def raise_invalid_crop
      raise ValidationError.new(
        'Validation failed',
        details: { crop: [ 'is outside the image bounds' ] }
      )
    end
  end
end
