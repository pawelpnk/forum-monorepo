module Messaging
  class SelectedUsersPresenceValidator
    def initialize(selected_users:, selected_user_ids:)
      @selected_users = selected_users
      @selected_user_ids = selected_user_ids
    end

    def call
      return if selected_users.size == selected_user_ids.size

      raise ActiveRecord::RecordNotFound.new('User not found', 'User')
    end

    private

    attr_reader :selected_users, :selected_user_ids
  end
end
