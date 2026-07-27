class NotificationBlueprint < Blueprinter::Base
  identifier :id

  fields :kind, :read_at, :created_at, :metadata, :notifiable_type, :notifiable_id

  field :actor do |notification, _options|
    actor = notification.actor

    {
      id: actor.id,
      username: actor.username
    }
  end
end
