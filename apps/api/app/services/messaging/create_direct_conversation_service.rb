module Messaging
  class CreateDirectConversationService
    def initialize(current_user:, target_user_id:)
      @current_user = current_user
      @target_user_id = target_user_id
    end

    def call
      find_target_user
      raise_forbidden_error! if direct_conversation_with_self?

      User.transaction do
        lock_users
        find_existing_conversation
        create_conversation unless conversation
      end

      conversation
    end

    private

    attr_reader :current_user, :target_user_id, :target_user, :conversation

    def find_target_user
      @target_user = User.find(target_user_id)
    end

    def direct_conversation_with_self?
      target_user == current_user
    end

    def raise_forbidden_error!
      raise ForbiddenError, 'You cannot create a direct conversation with yourself'
    end

    def lock_users
      User.where(id: locked_user_ids).lock.to_a
    end

    def locked_user_ids
      [ current_user.id, target_user.id ].sort
    end

    def find_existing_conversation
      @conversation = Conversations::ExistingDirectQuery.new(
        current_user: current_user,
        target_user: target_user
      ).call
    end

    def create_conversation
      @conversation = Conversation.new(kind: 'direct', created_by: current_user)
      build_memberships
      conversation.save!
    end

    def build_memberships
      [ current_user, target_user ].each do |user|
        conversation.conversation_memberships.build(user: user)
      end
    end
  end
end
