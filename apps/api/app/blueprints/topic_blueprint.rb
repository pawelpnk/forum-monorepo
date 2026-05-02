class TopicBlueprint < Blueprinter::Base
  identifier :id

  fields :title, :category_id

  field :can_delete do |_topic, options|
    options[:current_user]&.admin? || false
  end
end
