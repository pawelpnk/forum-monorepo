module Messages
  class PaginatedQuery
    DEFAULT_LIMIT = 20
    MAX_LIMIT = 50

    def initialize(conversation:, before_id:, limit:)
      @conversation = conversation
      @before_id = before_id
      @limit = limit
    end

    def call
      find_messages
      reverse_messages

      {
        messages: messages,
        next_before_id: messages.first&.id,
        has_more: older_messages?
      }
    end

    private

    attr_reader :conversation, :before_id, :limit, :messages

    def find_messages
      @messages = messages_scope.limit(parsed_limit).to_a
    end

    def reverse_messages
      @messages = messages.reverse
    end

    def messages_scope
      scope = conversation.messages
                          .includes(:user, :message_reactions, conversation: { conversation_memberships: :user })
                          .order(id: :desc)
      scope = scope.where('messages.id < ?', before_id) if before_id.present?

      scope
    end

    def parsed_limit
      requested_limit = limit.to_i
      requested_limit = DEFAULT_LIMIT if requested_limit <= 0

      [ requested_limit, MAX_LIMIT ].min
    end

    def older_messages?
      first_message = messages.first
      return false unless first_message

      conversation.messages.where('id < ?', first_message.id).exists?
    end
  end
end
