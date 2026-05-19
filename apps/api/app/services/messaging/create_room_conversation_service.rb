module Messaging
  class CreateRoomConversationService
    def initialize(current_user:, title:, user_ids:)
      @current_user = current_user
      @title = title
      @user_ids = user_ids
    end

    def call
      users = selected_users
      conversation = Conversation.new(kind: 'room', title: title, created_by: current_user)

      ([ current_user ] + users).each do |user|
        conversation.conversation_memberships.build(user: user)
      end

      conversation.save!
      conversation
    end

    private

    attr_reader :current_user, :title, :user_ids

    def selected_users
      ids = Array(user_ids).map(&:to_i).uniq - [ current_user.id ]
      return [] if ids.empty?

      users = User.where(id: ids).to_a
      raise ActiveRecord::RecordNotFound.new('User not found', 'User') if users.size != ids.size

      users.sort_by { |user| ids.index(user.id) || ids.size }
    end
  end
end
