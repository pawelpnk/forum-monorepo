module Messages
  class HeartReactionUsersQuery
    def initialize(message:)
      @message = message
    end

    def call
      heart_reactions.map do |reaction|
        user_payload(reaction.user)
      end
    end

    private

    attr_reader :message

    def heart_reactions
      message.message_reactions.heart.includes(:user)
    end

    def user_payload(user)
      {
        id: user.id,
        username: user.username
      }
    end
  end
end
