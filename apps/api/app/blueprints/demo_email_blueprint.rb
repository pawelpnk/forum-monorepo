class DemoEmailBlueprint < Blueprinter::Base
  identifier :id

  fields :recipient_email,
         :subject,
         :body_text,
         :body_html,
         :kind,
         :metadata,
         :read_at,
         :created_at
end
