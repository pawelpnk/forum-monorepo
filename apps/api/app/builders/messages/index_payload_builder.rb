module Messages
  class IndexPayloadBuilder
    def initialize(current_user:, conversation_id:, before_id:, limit:)
      @current_user = current_user
      @conversation_id = conversation_id
      @before_id = before_id
      @limit = limit
    end

    def call
      find_conversation
      build_query
      load_messages
      build_metadata

      {
        messages: messages,
        metadata: metadata
      }
    end

    private

    attr_reader :current_user, :conversation_id, :before_id, :limit, :conversation, :query, :messages, :metadata

    def find_conversation
      @conversation = Conversations::FindWithMembershipsQuery.new(
        user: current_user,
        id: conversation_id
      ).call
    end

    def build_query
      @query = Messages::PaginatedQuery.new(
        conversation: conversation,
        before_id: before_id,
        limit: limit
      )
    end

    def load_messages
      @messages = query.call
    end

    def build_metadata
      @metadata = Messages::PaginationMetadataBuilder.new(
        conversation: conversation,
        messages: messages
      ).call
    end
  end
end
