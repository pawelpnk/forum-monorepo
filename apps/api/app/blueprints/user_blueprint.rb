class UserBlueprint < Blueprinter::Base
  identifier :id

  fields :email, :username, :role, :email_two_factor_enabled

  field :avatar_url do |user, _options|
    Media::AvatarUrlBuilder.new(user: user).call
  end

  field :online do |user, _options|
    user.online?
  end

  field :restriction_status do |user, _options|
    UserRestrictions::StatusBuilder.new(user: user).call
  end
end
