module Polls
  class CreateForPollableValidator
    def initialize(pollable:, options:, duration_key:, allowed_durations:)
      @pollable = pollable
      @options = options
      @duration_key = duration_key
      @allowed_durations = allowed_durations
    end

    def call
      validate_pollable
      validate_duration
      validate_options
    end

    private

    attr_reader :pollable, :options, :duration_key, :allowed_durations

    def validate_pollable
      return if pollable.is_a?(LoungePost)
      return if pollable.is_a?(Post) && first_topic_post?

      raise ValidationError.new(
        'Polls can only be attached to the first topic post or a lounge post',
        details: { pollable: [ 'is not eligible for polls' ] }
      )
    end

    def first_topic_post?
      pollable.topic.posts.order(:id).first == pollable
    end

    def validate_duration
      return if duration_key.blank?
      return if allowed_durations.key?(duration_key)

      raise ValidationError.new(
        'Poll duration is invalid',
        details: { duration: [ 'is not included in the list' ] }
      )
    end

    def validate_options
      errors = option_errors
      return if errors.empty?

      raise ValidationError.new('Poll options are invalid', details: { poll_options: errors })
    end

    def option_errors
      errors = []
      errors << "must have at least #{Poll::MIN_OPTIONS} options" if options.size < Poll::MIN_OPTIONS
      errors << "must have at most #{Poll::MAX_OPTIONS} options" if options.size > Poll::MAX_OPTIONS
      errors << 'cannot be blank' if options.any?(&:blank?)
      errors << 'must be unique' if duplicate_options?

      errors
    end

    def duplicate_options?
      normalized_options = options.map(&:downcase)

      normalized_options.uniq.size != normalized_options.size
    end
  end
end
