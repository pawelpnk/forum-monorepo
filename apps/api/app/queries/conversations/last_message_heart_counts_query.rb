module Conversations
  class LastMessageHeartCountsQuery
    def initialize(message_ids:)
      @message_ids = message_ids
    end

    def call
      return {} if message_ids.empty?

      MessageReaction.heart.where(message_id: message_ids).group(:message_id).count
    end

    private

    attr_reader :message_ids
  end
end
