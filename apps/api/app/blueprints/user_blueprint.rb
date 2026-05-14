class UserBlueprint < Blueprinter::Base
  identifier :id

  fields :email, :username, :role
end
