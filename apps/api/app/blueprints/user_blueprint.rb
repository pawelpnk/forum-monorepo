class UserBlueprint < Blueprinter::Base
  identifier :id

  fields :email, :username, :role

  field :avatar_url do |user, _options|
    Users::IdentityPayloadBuilder.new(user: user).call[:avatar_url]
  end

  field :online do |user, _options|
    user.online?
  end

  field :restriction_status do |user, _options|
    UserRestrictions::StatusBuilder.new(user: user).call
  end
end
