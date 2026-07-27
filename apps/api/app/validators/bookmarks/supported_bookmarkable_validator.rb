module Bookmarks
  class SupportedBookmarkableValidator
    SUPPORTED_TYPES = [ Topic, Post, LoungePost, LoungeReply ].freeze

    private_constant :SUPPORTED_TYPES

    def initialize(record:)
      @record = record
    end

    def call
      return if supported?

      raise ArgumentError, "Unsupported bookmarkable: #{record.class.name}"
    end

    private

    attr_reader :record

    def supported?
      SUPPORTED_TYPES.any? { |type| record.is_a?(type) }
    end
  end
end
