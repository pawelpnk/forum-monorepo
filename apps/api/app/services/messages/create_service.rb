module Messages
  class CreateService
    def initialize(current_user:, conversation_id:, body:, images:)
      @current_user = current_user
      @conversation_id = conversation_id
      @body = body
      @images = images
    end

    def call
      find_conversation
      create_message

      message
    end

    private

    attr_reader :current_user, :conversation_id, :body, :images, :conversation, :message

    def find_conversation
      @conversation = Conversations::FindWithMembershipsQuery.new(
        user: current_user,
        id: conversation_id
      ).call
    end

    def create_message
      @message = Messaging::CreateMessageService.new(
        current_user: current_user,
        conversation: conversation,
        body: body,
        images: images
      ).call
    end
  end
end
