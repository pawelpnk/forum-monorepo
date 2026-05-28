class LoungePostBlueprint < Blueprinter::Base
  identifier :id

  fields :body, :created_at

  field :author do |lounge_post, _options|
    Users::IdentityPayloadBuilder.new(user: lounge_post.user).call
  end

  field :images do |lounge_post, _options|
    Media::ImagePayloadBuilder.new(attachments: lounge_post.images).call
  end

  field :poll do |lounge_post, options|
    next nil unless lounge_post.poll

    Polls::PayloadBuilder.new(poll: lounge_post.poll, current_user: options[:current_user]).call
  end

  field :can_edit do |lounge_post, options|
    lounge_post.editable_by?(options[:current_user])
  end

  field :can_delete do |lounge_post, options|
    lounge_post.deletable_by?(options[:current_user])
  end

  field :reaction_score do |lounge_post, _options|
    lounge_post.reaction_score
  end

  field :my_reaction do |lounge_post, options|
    lounge_post.reaction_for(options[:current_user])
  end

  field :can_react do |lounge_post, options|
    lounge_post.reactable_by?(options[:current_user])
  end

  field :bookmarked do |lounge_post, options|
    lounge_post.bookmarked_by?(options[:current_user])
  end

  field :can_bookmark do |lounge_post, options|
    lounge_post.bookmarkable_by?(options[:current_user])
  end

  field :subscribed do |lounge_post, options|
    lounge_post.subscribed_by?(options[:current_user])
  end

  field :can_subscribe do |lounge_post, options|
    lounge_post.subscribable_by?(options[:current_user])
  end

  field :can_report do |lounge_post, options|
    lounge_post.reportable_by?(options[:current_user])
  end

  field :mentioned_users do |lounge_post, _options|
    lounge_post.mentioned_users.map do |user|
      {
        id: user.id,
        username: user.username
      }
    end
  end

  field :replies_count do |lounge_post, _options|
    lounge_post.lounge_replies_count
  end
end
