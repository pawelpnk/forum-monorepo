class UserRestrictionBlueprint < Blueprinter::Base
  identifier :id

  fields :kind, :reason, :starts_at, :expires_at, :revoked_at, :metadata, :created_at

  field :permanent do |restriction, _options|
    restriction.permanent?
  end

  field :active do |restriction, _options|
    restriction.active?
  end

  field :blocked_areas do |restriction, _options|
    restriction.blocked_areas
  end

  field :moderator do |restriction, _options|
    {
      id: restriction.moderator.id,
      username: restriction.moderator.username,
      role: restriction.moderator.role
    }
  end

  field :revoked_by do |restriction, _options|
    next nil unless restriction.revoked_by

    {
      id: restriction.revoked_by.id,
      username: restriction.revoked_by.username,
      role: restriction.revoked_by.role
    }
  end
end
