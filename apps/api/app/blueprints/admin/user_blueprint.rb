module Admin
  class UserBlueprint < Blueprinter::Base
    identifier :id

    fields :email, :username, :role, :created_at

    field :avatar_url do |user, _options|
      ::Users::IdentityPayloadBuilder.new(user: user).call[:avatar_url]
    end

    field :online do |user, _options|
      user.online?
    end

    field :active_restrictions do |user, _options|
      restrictions = user.user_restrictions.select(&:active?)
      UserRestrictionBlueprint.render_as_hash(restrictions)
    end

    view :detail do
      field :restrictions do |user, _options|
        restrictions = user.user_restrictions.sort_by(&:created_at).reverse
        UserRestrictionBlueprint.render_as_hash(restrictions)
      end
    end
  end
end
