module Messages
  class HeartReactionUsersQuery
    def initialize(message:)
      @message = message
    end

    def call
      message
        .message_reactions
        .heart
        .includes(:user)
        .map(&:user)
    end

    private

    attr_reader :message
  end
end
