class MessageBlueprint < Blueprinter::Base
  identifier :id

  fields :conversation_id, :body, :created_at

  field :author do |message, _options|
    {
      id: message.user.id,
      username: message.user.username,
      role: message.user.role,
      avatar_url: Media::AvatarUrlBuilder.new(user: message.user).call
    }
  end

  field :images do |message, _options|
    Media::ImagePayloadBuilder.new(attachments: message.images).call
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
    Messages::ReadReceipts::ReadByBuilder.new(message: message).call
  end

  field :unread_by do |message, _options|
    Messages::ReadReceipts::UnreadByBuilder.new(message: message).call
  end
end
