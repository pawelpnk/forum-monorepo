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
      @messages = messages_scope.limit(parsed_limit).to_a
    end

    def reverse_messages
      @messages = messages.reverse
    end

    def messages_scope
      scope = conversation.messages
                          .includes(
                            { user: { avatar_attachment: :blob } },
                            :message_reactions,
                            { images_attachments: :blob },
                            { conversation: { conversation_memberships: :user } }
                          )
                          .order(id: :desc)
      scope = scope.where('messages.id < ?', before_id) if before_id.present?

      scope
    end

    def parsed_limit
      requested_limit = limit.to_i
      requested_limit = DEFAULT_LIMIT if requested_limit <= 0

      [ requested_limit, MAX_LIMIT ].min
    end
  end
end
