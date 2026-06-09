class MessageBlueprint < Blueprinter::Base
  identifier :id

  fields :conversation_id, :body, :created_at

  field :author do |message, _options|
    Users::IdentityPayloadBuilder.new(user: message.user).call
  end

  field :images do |message, _options|
    Media::ImagePayloadBuilder.new(attachments: message.images).call
  end

  field :mine do |message, options|
    message.user_id == options[:current_user]&.id
  end

  field :heart_count do |message, options|
    heart_counts = options[:heart_counts_by_message_id]
    next heart_counts.fetch(message.id, 0) if heart_counts

    message.heart_count
  end

  field :hearted_by_current_user do |message, options|
    hearted_message_ids = options[:hearted_message_ids_by_current_user]
    next hearted_message_ids.key?(message.id) if hearted_message_ids

    message.hearted_by?(options[:current_user])
  end

  field :read_by do |message, options|
    read_receipts = options[:read_receipts_by_message_id]
    next read_receipts[message.id][:read_by] if read_receipts&.key?(message.id)

    Messages::ReadReceipts::ReadByBuilder.new(message: message).call
  end

  field :unread_by do |message, options|
    read_receipts = options[:read_receipts_by_message_id]
    next read_receipts[message.id][:unread_by] if read_receipts&.key?(message.id)

    Messages::ReadReceipts::UnreadByBuilder.new(message: message).call
  end
end
