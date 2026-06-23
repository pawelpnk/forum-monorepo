module Messages
  class FindQuery
    INCLUDES = [
      { user: { avatar_attachment: :blob } },
      :message_reactions,
      { images_attachments: :blob },
      { conversation: { conversation_memberships: :user } }
    ].freeze

    def initialize(conversation:, id:)
      @conversation = conversation
      @id = id
    end

    def call
      conversation.messages.includes(*INCLUDES).find(id)
    end

    private

    attr_reader :conversation, :id
  end
end
