class PublicUserBlueprint < Blueprinter::Base
  identifier :id

  fields :username, :role

  field :avatar_url do |user, _options|
    Users::IdentityPayloadBuilder.new(user: user).call[:avatar_url]
  end

  field :online do |user, _options|
    user.online?
  end

  field :last_seen_at do |user, _options|
    user.last_seen_at
  end

  field :reaction_score do |user, _options|
    user.reaction_score
  end

  field :my_reaction do |user, options|
    user.reaction_for(options[:current_user])
  end

  field :can_react do |user, options|
    user.reactable_by?(options[:current_user])
  end

  field :followed_by_current_user do |user, options|
    user.followed_by?(options[:current_user])
  end

  field :can_follow do |user, options|
    user.followable_by?(options[:current_user])
  end

  field :followers_count do |user, _options|
    user.followers.count
  end

  field :following_count do |user, _options|
    user.following.count
  end
end
