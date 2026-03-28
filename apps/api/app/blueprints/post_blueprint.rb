class PostBlueprint < Blueprinter::Base
  identifier :id

  fields :body, :topic_id, :created_at
end
