module Conversations
  class CurrentUserHeartedMessageIdsQuery
    def initialize(message_ids:, current_user:)
      @message_ids = message_ids
      @current_user = current_user
    end

    def call
      return {} if current_user.blank? || message_ids.empty?

      MessageReaction
        .heart
        .where(message_id: message_ids, user_id: current_user.id)
        .pluck(:message_id)
        .index_with(true)
    end

    private

    attr_reader :message_ids, :current_user
  end
end
