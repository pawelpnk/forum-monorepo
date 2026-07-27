module Polls
  class CreateForPollableService
    ALLOWED_DURATIONS = {
      '1h' => 1.hour,
      '3h' => 3.hours,
      '6h' => 6.hours,
      '12h' => 12.hours,
      '24h' => 24.hours,
      '3d' => 3.days,
      '7d' => 7.days
    }.freeze

    def initialize(pollable:, poll_params:)
      @pollable = pollable
      @poll_params = poll_params
    end

    def call
      return nil unless poll_params_present?

      normalize_question
      normalize_options
      normalize_duration_key
      validate_poll
      normalize_closes_at
      build_poll
      build_options
      save_poll!

      poll
    end

    private

    attr_reader :pollable, :poll_params, :question, :options, :duration_key, :closes_at, :poll

    def poll_params_present?
      poll_params.present?
    end

    def normalize_question
      @question = poll_params[:question].to_s.strip
    end

    def normalize_options
      @options = Array(poll_params[:options]).map { |option| option.to_s.strip }
    end

    def normalize_duration_key
      @duration_key = poll_params[:duration].presence
    end

    def validate_poll
      Polls::CreateForPollableValidator.new(
        pollable: pollable,
        options: options,
        duration_key: duration_key,
        allowed_durations: ALLOWED_DURATIONS
      ).call
    end

    def normalize_closes_at
      @closes_at = nil
      return unless duration_key

      @closes_at = Time.current + ALLOWED_DURATIONS.fetch(duration_key)
    end

    def build_poll
      @poll = pollable.build_poll(question: question, closes_at: closes_at)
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
