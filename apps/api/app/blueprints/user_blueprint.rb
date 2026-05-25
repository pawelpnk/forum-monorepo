class UserBlueprint < Blueprinter::Base
  identifier :id

  fields :email, :username, :role

  field :restriction_status do |user, _options|
    UserRestrictions::StatusBuilder.new(user: user).call
  end
end
