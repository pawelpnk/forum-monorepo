class TopicBlueprint < Blueprinter::Base
  identifier :id

  fields :title, :category_id

  field :can_delete do |_topic, options|
    options[:current_user]&.admin? || false
  end

  field :bookmarked do |topic, options|
    bookmarked_ids = options[:bookmarked_topic_ids_by_current_user]

    bookmarked_ids ? bookmarked_ids.include?(topic.id) : topic.bookmarked_by?(options[:current_user])
  end

  field :can_bookmark do |topic, options|
    topic.bookmarkable_by?(options[:current_user])
  end

  field :subscribed do |topic, options|
    subscribed_ids = options[:subscribed_topic_ids_by_current_user]

    subscribed_ids ? subscribed_ids.include?(topic.id) : topic.subscribed_by?(options[:current_user])
  end

  field :can_subscribe do |topic, options|
    topic.subscribable_by?(options[:current_user])
  end
end
