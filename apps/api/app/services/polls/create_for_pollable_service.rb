module Polls
  class CreateForPollableService
    def initialize(pollable:, poll_params:)
      @pollable = pollable
      @poll_params = poll_params
    end

    def call
      return nil unless poll_params_present?

      validate_pollable!
      normalize_question
      normalize_options
      validate_options!
      build_poll
      build_options
      save_poll!

      poll
    end

    private

    attr_reader :pollable, :poll_params, :question, :options, :poll

    def poll_params_present?
      poll_params.present?
    end

    def validate_pollable!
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

    def normalize_question
      @question = poll_params[:question].to_s.strip
    end

    def normalize_options
      @options = Array(poll_params[:options]).map { |option| option.to_s.strip }
    end

    def validate_options!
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

    def build_poll
      @poll = pollable.build_poll(question: question)
    end

    def build_options
      options.each_with_index do |option, index|
        poll.poll_options.build(body: option, position: index)
      end
    end

    def save_poll!
      poll.save!
    end
  end
end
