module Messaging
  class AddMembersService
    def initialize(current_user:, conversation:, user_ids:)
      @current_user = current_user
      @conversation = conversation
      @user_ids = user_ids
    end

    def call
      raise_if_direct_conversation!
      raise_unless_room_creator!

      find_selected_users
      raise_if_duplicate_members!
      raise_if_room_member_limit_exceeded!

      create_memberships
      broadcast_conversation_updated

      conversation
    end

    private

    attr_reader :current_user, :conversation, :user_ids, :selected_users

    def raise_if_direct_conversation!
      raise ForbiddenError, 'You cannot add members to a direct conversation' if conversation.direct?
    end

    def raise_unless_room_creator!
      raise ForbiddenError, 'Only the room creator can add members' unless conversation.created_by == current_user
    end

    def find_selected_users
      @selected_users = []
      return if selected_user_ids.empty?

      @selected_users = User.where(id: selected_user_ids).to_a
      raise_if_missing_users!
      @selected_users = selected_users.sort_by { |user| selected_user_ids.index(user.id) || selected_user_ids.size }
    end

    def selected_user_ids
      @selected_user_ids ||= Array(user_ids).map(&:to_i).uniq - [ current_user.id ]
    end

    def raise_if_missing_users!
      return if selected_users.size == selected_user_ids.size

      raise ActiveRecord::RecordNotFound.new('User not found', 'User')
    end

    def raise_if_duplicate_members!
      return unless conversation.conversation_memberships.where(user_id: selected_users.map(&:id)).exists?

      raise ForbiddenError, 'User is already a member of this conversation'
    end

    def raise_if_room_member_limit_exceeded!
      return unless conversation.users.count + selected_users.size > Conversation::MAX_ROOM_MEMBERS

      raise ForbiddenError, 'Room conversations can have at most 10 members'
    end

    def create_memberships
      selected_users.each do |user|
        conversation.conversation_memberships.create!(user: user)
      end
    end

    def broadcast_conversation_updated
      Messaging::Broadcaster.conversation_updated(conversation)
    end
  end
end
