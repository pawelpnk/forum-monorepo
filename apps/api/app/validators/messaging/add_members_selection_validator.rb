module Messaging
  class AddMembersSelectionValidator
    def initialize(conversation:, selected_users:)
      @conversation = conversation
      @selected_users = selected_users
    end

    def call
      validate_no_duplicate_members
      validate_room_member_limit
    end

    private

    attr_reader :conversation, :selected_users

    def validate_no_duplicate_members
      return unless conversation.conversation_memberships.where(user_id: selected_user_ids).exists?

      raise ForbiddenError, 'User is already a member of this conversation'
    end

    def validate_room_member_limit
      return unless conversation.users.count + selected_users.size > Conversation::MAX_ROOM_MEMBERS

      raise ForbiddenError, 'Room conversations can have at most 10 members'
    end

    def selected_user_ids
      selected_users.map(&:id)
    end
  end
end
