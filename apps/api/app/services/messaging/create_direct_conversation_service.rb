module Messaging
  class CreateDirectConversationService
    def initialize(current_user:, target_user_id:)
      @current_user = current_user
      @target_user_id = target_user_id
    end

    def call
      target_user = User.find(target_user_id)
      raise ForbiddenError, 'You cannot create a direct conversation with yourself' if target_user == current_user

      User.transaction do
        User.where(id: [ current_user.id, target_user.id ].sort).lock.to_a
        existing_conversation || create_conversation(target_user)
      end
    end

    private

    attr_reader :current_user, :target_user_id

    def existing_conversation
      Conversation.direct
                  .joins(:conversation_memberships)
                  .where(conversation_memberships: { user_id: [ current_user.id, target_user_id.to_i ] })
                  .group('conversations.id')
                  .having('COUNT(DISTINCT conversation_memberships.user_id) = ?', Conversation::DIRECT_MEMBERS)
                  .first
    end

    def create_conversation(target_user)
      conversation = Conversation.new(kind: 'direct', created_by: current_user)
      [ current_user, target_user ].each do |user|
        conversation.conversation_memberships.build(user: user)
      end

      conversation.save!
      conversation
    end
  end
end
