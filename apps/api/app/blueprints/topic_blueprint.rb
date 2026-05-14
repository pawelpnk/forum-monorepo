class TopicBlueprint < Blueprinter::Base
  identifier :id

  fields :title, :category_id

  field :can_delete do |_topic, options|
    options[:current_user]&.admin? || false
  end

  field :bookmarked do |topic, options|
    topic.bookmarked_by?(options[:current_user])
  end

  field :can_bookmark do |topic, options|
    topic.bookmarkable_by?(options[:current_user])
  end

  field :subscribed do |topic, options|
    topic.subscribed_by?(options[:current_user])
  end

  field :can_subscribe do |topic, options|
    topic.subscribable_by?(options[:current_user])
  end
end
