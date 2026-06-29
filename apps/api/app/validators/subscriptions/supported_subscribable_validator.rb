module Subscriptions
  class SupportedSubscribableValidator
    SUPPORTED_TYPES = [ Topic, LoungePost ].freeze

    private_constant :SUPPORTED_TYPES

    def initialize(record:)
      @record = record
    end

    def call
      return if supported?

      raise ArgumentError, "Unsupported subscribable: #{record.class.name}"
    end

    private

    attr_reader :record

    def supported?
      SUPPORTED_TYPES.any? { |type| record.is_a?(type) }
    end
  end
end
