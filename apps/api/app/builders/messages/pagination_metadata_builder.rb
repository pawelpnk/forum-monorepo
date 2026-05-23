module Messages
  class PaginationMetadataBuilder
    def initialize(conversation:, messages:)
      @conversation = conversation
      @messages = messages
    end

    def call
      find_first_message
      build_payload
    end

    private

    attr_reader :conversation, :messages, :first_message

    def find_first_message
      @first_message = messages.first
    end

    def build_payload
      {
        next_before_id: first_message&.id,
        has_more: older_messages?
      }
    end

    def older_messages?
      return false unless first_message

      conversation.messages.where('id < ?', first_message.id).exists?
    end
  end
end
