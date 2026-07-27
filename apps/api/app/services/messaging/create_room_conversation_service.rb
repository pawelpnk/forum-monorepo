module Messaging
  class CreateRoomConversationService
    def initialize(current_user:, title:, user_ids:)
      @current_user = current_user
      @title = title
      @user_ids = user_ids
    end

    def call
      find_selected_users
      build_conversation
      build_memberships
      save_conversation!

      conversation
    end

    private

    attr_reader :current_user, :title, :user_ids, :selected_users, :conversation

    def find_selected_users
      @selected_users = []
      return if selected_user_ids.empty?

      @selected_users = User.where(id: selected_user_ids).to_a
      validate_selected_users_present
      @selected_users = selected_users.sort_by { |user| selected_user_ids.index(user.id) || selected_user_ids.size }
    end

    def selected_user_ids
      @selected_user_ids ||= Array(user_ids).map(&:to_i).uniq - [ current_user.id ]
    end

    def validate_selected_users_present
      Messaging::SelectedUsersPresenceValidator.new(
        selected_users: selected_users,
        selected_user_ids: selected_user_ids
      ).call
    end

    def build_conversation
      @conversation = Conversation.new(kind: 'room', title: title, created_by: current_user)
    end

    def room_members
      [ current_user ] + selected_users
    end

    def build_memberships
      room_members.each do |user|
        conversation.conversation_memberships.build(user: user)
      end
    end

    def save_conversation!
      conversation.save!
    end
  end
end
