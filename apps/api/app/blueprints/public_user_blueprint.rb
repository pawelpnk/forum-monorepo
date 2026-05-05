class PublicUserBlueprint < Blueprinter::Base
  identifier :id

  fields :username, :role

  field :reaction_score do |user, _options|
    user.reaction_score
  end

  field :my_reaction do |user, options|
    user.reaction_for(options[:current_user])
  end

  field :can_react do |user, options|
    user.reactable_by?(options[:current_user])
  end
end
