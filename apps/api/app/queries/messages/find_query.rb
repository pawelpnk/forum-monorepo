module Messages
  class FindQuery
    def initialize(conversation:, id:)
      @conversation = conversation
      @id = id
    end

    def call
      conversation.messages.find(id)
    end

    private

    attr_reader :conversation, :id
  end
end
