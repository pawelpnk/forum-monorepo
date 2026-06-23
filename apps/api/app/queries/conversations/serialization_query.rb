module Conversations
  class SerializationQuery
    INCLUDES = [
      :created_by,
      { users: { avatar_attachment: :blob } },
      { conversation_memberships: :user },
      {
        last_message: [
          { user: { avatar_attachment: :blob } },
          { images_attachments: :blob }
        ]
      }
    ].freeze

    def initialize(id:)
      @id = id
    end

    def call
      Conversation.includes(*INCLUDES).find(id)
    end

    private

    attr_reader :id
  end
end
