module Media
  class AttachImagesValidator
    LIMITS = {
      Post => 5,
      LoungePost => 5,
      LoungeReply => 5,
      Message => 3
    }.freeze

    def initialize(record:, files:)
      @record = record
      @files = files
    end

    def call
      return if files.size <= max_images

      raise ValidationError.new(
        'Validation failed',
        details: { images: [ "can include at most #{max_images} images" ] }
      )
    end

    private

    attr_reader :record, :files

    def max_images
      LIMITS.fetch(record.class)
    end
  end
end
