class LoungeReplyBlueprint < Blueprinter::Base
  identifier :id

  fields :lounge_post_id, :body, :created_at

  field :author do |lounge_reply, _options|
    {
      id: lounge_reply.user.id,
      username: lounge_reply.user.username,
      role: lounge_reply.user.role
    }
  end

  field :can_edit do |lounge_reply, options|
    lounge_reply.editable_by?(options[:current_user])
  end

  field :can_delete do |lounge_reply, options|
    lounge_reply.deletable_by?(options[:current_user])
  end

  field :reaction_score do |lounge_reply, _options|
    lounge_reply.reaction_score
  end

  field :my_reaction do |lounge_reply, options|
    lounge_reply.reaction_for(options[:current_user])
  end

  field :can_react do |lounge_reply, options|
    lounge_reply.reactable_by?(options[:current_user])
  end

  field :bookmarked do |lounge_reply, options|
    lounge_reply.bookmarked_by?(options[:current_user])
  end

  field :can_bookmark do |lounge_reply, options|
    lounge_reply.bookmarkable_by?(options[:current_user])
  end

  field :mentioned_users do |lounge_reply, _options|
    lounge_reply.mentioned_users.map do |user|
      {
        id: user.id,
        username: user.username
      }
    end
  end
end
