class PostBlueprint < Blueprinter::Base
  identifier :id

  fields :body, :topic_id, :user_id, :created_at

  field :can_edit do |post, options|
    post.editable_by?(options[:current_user])
  end

  field :can_delete do |_post, options|
    options[:current_user]&.admin? || false
  end
end
