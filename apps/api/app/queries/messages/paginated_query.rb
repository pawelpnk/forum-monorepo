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

      messages
    end

    private

    attr_reader :conversation, :before_id, :limit, :messages

    def find_messages
      @messages = filtered_scope.limit(parsed_limit).to_a
    end

    def reverse_messages
      @messages = messages.reverse
    end

    def filtered_scope
      return base_scope if before_id.blank?

      base_scope.where('messages.id < ?', before_id)
    end

    def base_scope
      conversation
        .messages
        .includes(
          { user: { avatar_attachment: :blob } },
          :message_reactions,
          { images_attachments: :blob },
          { conversation: { conversation_memberships: :user } }
        )
        .order(id: :desc)
    end

    def parsed_limit
      requested_limit = limit.to_i
      requested_limit = DEFAULT_LIMIT if requested_limit <= 0

      [ requested_limit, MAX_LIMIT ].min
    end
  end
end
