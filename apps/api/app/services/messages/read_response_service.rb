module Messages
  class ReadResponseService
    def initialize(current_user:, conversation_id:, message_id:)
      @current_user = current_user
      @conversation_id = conversation_id
      @message_id = message_id
    end

    def call
      find_conversation
      mark_read

      response_payload
    end

    private

    attr_reader :current_user, :conversation_id, :message_id, :conversation, :membership

    def find_conversation
      @conversation = Conversations::FindWithMembershipsQuery.new(
        user: current_user,
        id: conversation_id
      ).call
    end

    def mark_read
      @membership = Messaging::MarkReadService.new(
        current_user: current_user,
        conversation: conversation,
        message_id: message_id
      ).call
    end

    def response_payload
      {
        last_read_message_id: membership.last_read_message_id,
        last_read_at: membership.last_read_at
      }
    end
  end
end
