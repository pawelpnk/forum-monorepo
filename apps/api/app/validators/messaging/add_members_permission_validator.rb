module Messaging
  class AddMembersPermissionValidator
    def initialize(current_user:, conversation:)
      @current_user = current_user
      @conversation = conversation
    end

    def call
      validate_not_direct_conversation
      validate_room_creator
    end

    private

    attr_reader :current_user, :conversation

    def validate_not_direct_conversation
      return unless conversation.direct?

      raise ForbiddenError, 'You cannot add members to a direct conversation'
    end

    def validate_room_creator
      return if conversation.created_by == current_user

      raise ForbiddenError, 'Only the room creator can add members'
    end
  end
end
