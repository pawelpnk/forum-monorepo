class NotificationBlueprint < Blueprinter::Base
  identifier :id

  fields :kind, :read_at, :created_at, :metadata, :notifiable_type, :notifiable_id

  field :actor do |notification, _options|
    {
      id: notification.actor.id,
      username: notification.actor.username
    }
  end
end
