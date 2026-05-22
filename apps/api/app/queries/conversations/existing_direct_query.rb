module Conversations
  class ExistingDirectQuery
    def initialize(current_user:, target_user:)
      @current_user = current_user
      @target_user = target_user
    end

    def call
      Conversation.direct
                  .joins(:conversation_memberships)
                  .where(conversation_memberships: { user_id: user_ids })
                  .group('conversations.id')
                  .having('COUNT(DISTINCT conversation_memberships.user_id) = ?', Conversation::DIRECT_MEMBERS)
                  .first
    end

    private

    attr_reader :current_user, :target_user

    def user_ids
      [ current_user.id, target_user.id ].sort
    end
  end
end
