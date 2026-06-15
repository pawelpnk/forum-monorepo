module Admin
  class UserBlueprint < Blueprinter::Base
    identifier :id

    fields :email, :username, :role, :created_at

    field :avatar_url do |user, _options|
      Media::AvatarUrlBuilder.new(user: user).call
    end

    field :online do |user, _options|
      user.online?
    end

    field :active_restrictions do |user, _options|
      UserRestrictionBlueprint.render_as_hash(user.active_user_restrictions)
    end

    view :detail do
      field :restrictions do |user, _options|
        UserRestrictionBlueprint.render_as_hash(user.user_restrictions_newest_first)
      end
    end
  end
end
