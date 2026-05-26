module Games
  class SubmitScoreService
    def initialize(user:, game_key:, attributes:)
      @user = user
      @game_key = game_key.to_s
      @attributes = attributes
    end

    def call
      validate_game_key
      normalize_score
      normalize_duration
      normalize_metadata
      validate_game_metadata
      build_score
      save_score!

      score
    end

    private

    attr_reader :user, :game_key, :attributes, :score_value, :duration_ms, :metadata, :score

    def validate_game_key
      return if GameScore.valid_game_key?(game_key)

      raise ActiveRecord::RecordNotFound.new('Game not found', 'Game')
    end

    def normalize_score
      @score_value = integer_attribute(:score, required: true)
      raise_validation_error(:score, 'must be greater than or equal to 0') if score_value.negative?
    end

    def normalize_duration
      @duration_ms = integer_attribute(:duration_ms, required: false)
      return if duration_ms.nil? || duration_ms >= 0

      raise_validation_error(:duration_ms, 'must be greater than or equal to 0')
    end

    def normalize_metadata
      @metadata = attributes[:metadata].presence || {}
      return if metadata.is_a?(Hash)

      raise_validation_error(:metadata, 'must be an object')
    end

    def validate_game_metadata
      return validate_snake_metadata if game_key == 'snake'

      validate_tetris_metadata if game_key == 'tetris'
    end

    def validate_snake_metadata
      validate_non_negative_metadata_integer(:length)
      validate_positive_metadata_integer(:board_width)
      validate_positive_metadata_integer(:board_height)
    end

    def validate_tetris_metadata
      validate_non_negative_metadata_integer(:lines)
      validate_non_negative_metadata_integer(:level)
    end

    def validate_non_negative_metadata_integer(key)
      value = metadata_value(key)
      return if value.nil?

      integer = integer_value(value)
      return if integer && integer >= 0

      raise_validation_error("metadata.#{key}", 'must be greater than or equal to 0')
    end

    def validate_positive_metadata_integer(key)
      value = metadata_value(key)
      return if value.nil?

      integer = integer_value(value)
      return if integer&.positive?

      raise_validation_error("metadata.#{key}", 'must be greater than 0')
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
      raise_validation_error(key, 'is required') if required && value.nil?
      return nil if value.nil?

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
