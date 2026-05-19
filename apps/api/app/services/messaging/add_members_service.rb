module Messaging
  class AddMembersService
    def initialize(current_user:, conversation:, user_ids:)
      @current_user = current_user
      @conversation = conversation
      @user_ids = user_ids
    end

    def call
      raise ForbiddenError, 'You cannot add members to a direct conversation' if conversation.direct?
      raise ForbiddenError, 'Only the room creator can add members' unless conversation.created_by == current_user

      users = selected_users
      raise ForbiddenError, 'User is already a member of this conversation' if duplicate_members?(users)
      raise ForbiddenError, 'Room conversations can have at most 10 members' if conversation.users.count + users.size > Conversation::MAX_ROOM_MEMBERS

      users.each do |user|
        conversation.conversation_memberships.create!(user: user)
      end

      Messaging::Broadcaster.conversation_updated(conversation)
      conversation
    end

    private

    attr_reader :current_user, :conversation, :user_ids

    def selected_users
      ids = Array(user_ids).map(&:to_i).uniq - [ current_user.id ]
      return [] if ids.empty?

      users = User.where(id: ids).to_a
      raise ActiveRecord::RecordNotFound.new('User not found', 'User') if users.size != ids.size

      users
    end

    def duplicate_members?(users)
      conversation.conversation_memberships.where(user_id: users.map(&:id)).exists?
    end
  end
end
