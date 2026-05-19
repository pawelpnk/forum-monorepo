class MessageBlueprint < Blueprinter::Base
  identifier :id

  fields :conversation_id, :body, :created_at

  field :author do |message, _options|
    {
      id: message.user.id,
      username: message.user.username,
      role: message.user.role
    }
  end

  field :mine do |message, options|
    message.user_id == options[:current_user]&.id
  end

  field :heart_count do |message, _options|
    message.heart_count
  end

  field :hearted_by_current_user do |message, options|
    message.hearted_by?(options[:current_user])
  end

  field :read_by do |message, _options|
    read_memberships_for(message).map do |membership|
      {
        id: membership.user.id,
        username: membership.user.username
      }
    end
  end

  field :unread_by do |message, _options|
    unread_memberships_for(message).map do |membership|
      {
        id: membership.user.id,
        username: membership.user.username
      }
    end
  end

  class << self
    private

    def read_memberships_for(message)
      memberships_for(message).select do |membership|
        membership.user_id == message.user_id ||
          membership.last_read_message_id.present? &&
            membership.last_read_message_id >= message.id
      end
    end

    def unread_memberships_for(message)
      memberships_for(message).reject do |membership|
        membership.user_id == message.user_id ||
          membership.last_read_message_id.present? &&
            membership.last_read_message_id >= message.id
      end
    end

    def memberships_for(message)
      association = message.conversation.association(:conversation_memberships)
      memberships = association.loaded? ? message.conversation.conversation_memberships : message.conversation.conversation_memberships.includes(:user)

      memberships.to_a
    end
  end
end
