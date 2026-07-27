module Messaging
  class AddMembersService
    def initialize(current_user:, conversation:, user_ids:)
      @current_user = current_user
      @conversation = conversation
      @user_ids = user_ids
    end

    def call
      validate_permissions
      find_selected_users
      validate_selection
      create_memberships
      broadcast_conversation_updated

      conversation
    end

    private

    attr_reader :current_user, :conversation, :user_ids, :selected_users

    def validate_permissions
      Messaging::AddMembersPermissionValidator.new(
        current_user: current_user,
        conversation: conversation
      ).call
    end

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

    def validate_selection
      Messaging::AddMembersSelectionValidator.new(
        conversation: conversation,
        selected_users: selected_users
      ).call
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
