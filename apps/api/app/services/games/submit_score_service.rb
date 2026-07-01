module Games
  class SubmitScoreService
    def initialize(user:, game_key:, attributes:)
      @user = user
      @game_key = game_key.to_s
      @attributes = attributes
    end

    def call
      validate_game_key
      parse_score
      validate_score
      parse_duration
      validate_duration
      normalize_metadata
      validate_snake_metadata
      validate_tetris_metadata
      build_score
      save_score!

      score
    end

    private

    attr_reader :user, :game_key, :attributes, :score_value, :duration_ms, :metadata, :score

    def validate_game_key
      Games::GameKeyValidator.new(game_key: game_key).call
    end

    def parse_score
      @score_value = integer_attribute(:score, required: true)
    end

    def validate_score
      return unless score_value.negative?

      raise_validation_error(:score, 'must be greater than or equal to 0')
    end

    def parse_duration
      @duration_ms = integer_attribute(:duration_ms, required: false)
    end

    def validate_duration
      return if duration_ms.nil? || duration_ms >= 0

      raise_validation_error(:duration_ms, 'must be greater than or equal to 0')
    end

    def normalize_metadata
      @metadata = attributes[:metadata].presence || {}
      return if metadata.is_a?(Hash)

      raise_validation_error(:metadata, 'must be an object')
    end

    def validate_snake_metadata
      return unless game_key == 'snake'

      validate_non_negative_metadata_integer(:length)
      validate_positive_metadata_integer(:board_width)
      validate_positive_metadata_integer(:board_height)
    end

    def validate_tetris_metadata
      return unless game_key == 'tetris'

      validate_non_negative_metadata_integer(:lines)
      validate_non_negative_metadata_integer(:level)
    end

    def validate_non_negative_metadata_integer(key)
      value = metadata_value(key)
      return if value.nil?

      integer = metadata_integer(value)
      return if non_negative_integer?(integer)

      raise_metadata_validation_error(key, 'must be greater than or equal to 0')
    end

    def validate_positive_metadata_integer(key)
      value = metadata_value(key)
      return if value.nil?

      integer = metadata_integer(value)
      return if positive_integer?(integer)

      raise_metadata_validation_error(key, 'must be greater than 0')
    end

    def metadata_integer(value)
      integer_value(value)
    end

    def non_negative_integer?(integer)
      integer && integer >= 0
    end

    def positive_integer?(integer)
      integer&.positive?
    end

    def raise_metadata_validation_error(key, message)
      raise_validation_error("metadata.#{key}", message)
    end

    def build_score
      @score = user.game_scores.build(
        game_key: game_key,
        score: score_value,
        duration_ms: duration_ms,
        metadata: metadata
      )
    end

    def save_score!
      score.save!
    end

    def integer_attribute(key, required:)
      value = attributes[key]
      validate_required_attribute(key, value) if required
      return nil if value.nil?

      parse_integer_attribute(key, value)
    end

    def validate_required_attribute(key, value)
      return unless value.nil?

      raise_validation_error(key, 'is required')
    end

    def parse_integer_attribute(key, value)
      integer = integer_value(value)
      raise_validation_error(key, 'must be an integer') if integer.nil?

      integer
    end

    def integer_value(value)
      Integer(value, exception: false)
    end

    def metadata_value(key)
      metadata[key.to_s] || metadata[key]
    end

    def raise_validation_error(attribute, message)
      raise ValidationError.new(
        'Validation failed',
        details: { attribute => [ message ] }
      )
    end
  end
end
