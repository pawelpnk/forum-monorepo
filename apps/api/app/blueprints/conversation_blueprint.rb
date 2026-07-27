class ConversationBlueprint < Blueprinter::Base
  identifier :id

  fields :kind, :created_by_id, :updated_at

  field :title do |conversation, options|
    conversation.display_title_for(options[:current_user])
  end

  field :participants do |conversation, _options|
    conversation.users.sort_by(&:id).map do |user|
      Users::IdentityPayloadBuilder.new(user: user).call
    end
  end

  field :last_message do |conversation, options|
    last_message = conversation.last_message
    next nil unless last_message

    MessageBlueprint.render_as_hash(last_message, options.except(:view))
  end

  field :unread_count do |conversation, options|
    unread_counts = options[:unread_counts_by_conversation_id]
    next unread_counts.fetch(conversation.id, 0) if unread_counts

    current_user = options[:current_user]
    next 0 unless current_user

    membership = conversation.membership_for(current_user)
    next 0 unless membership

    scope = conversation.messages.where.not(user_id: current_user.id)
    scope = scope.where('id > ?', membership.last_read_message_id) if membership.last_read_message_id.present?
    scope.count
  end

  view :detail do
    field :can_add_members do |conversation, options|
      conversation.can_add_members?(options[:current_user])
    end
  end
end
