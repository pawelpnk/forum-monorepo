module Media
  class ImageFileValidator
    ALLOWED_CONTENT_TYPES = %w[image/jpeg image/png].freeze

    def initialize(file:, max_size:, attribute:)
      @file = file
      @max_size = max_size
      @attribute = attribute
    end

    def call
      validate_presence
      validate_size
      validate_content_type

      file
    end

    private

    attr_reader :file, :max_size, :attribute

    def validate_presence
      return if file.present?

      raise_validation_error('must be attached')
    end

    def validate_size
      return if file.size <= max_size

      raise_validation_error("must be smaller than #{max_size / 1.megabyte}MB")
    end

    def validate_content_type
      return if ALLOWED_CONTENT_TYPES.include?(detected_content_type)

      raise_validation_error('must be a JPG or PNG image')
    end

    def detected_content_type
      @detected_content_type ||= Marcel::MimeType.for(
        file.tempfile,
        name: file.original_filename
      )
    end

    def raise_validation_error(message)
      raise ValidationError.new(
        'Validation failed',
        details: { attribute => [ message ] }
      )
    end
  end
end
