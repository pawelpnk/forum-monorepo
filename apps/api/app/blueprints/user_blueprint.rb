class UserBlueprint < Blueprinter::Base
  identifier :id

  fields :email, :username, :role

  field :avatar_url do |user, _options|
    Media::AvatarUrlBuilder.new(user: user).call
  end

  field :restriction_status do |user, _options|
    UserRestrictions::StatusBuilder.new(user: user).call
  end
end
