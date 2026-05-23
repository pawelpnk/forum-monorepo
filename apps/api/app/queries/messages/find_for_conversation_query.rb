module Messages
  class FindForConversationQuery
    def initialize(user:, conversation_id:, message_id:)
      @user = user
      @conversation_id = conversation_id
      @message_id = message_id
    end

    def call
      find_conversation
      find_message
    end

    private

    attr_reader :user, :conversation_id, :message_id, :conversation

    def find_conversation
      @conversation = Conversations::FindWithMembershipsQuery.new(
        user: user,
        id: conversation_id
      ).call
    end

    def find_message
      Messages::FindQuery.new(
        conversation: conversation,
        id: message_id
      ).call
    end
  end
end
