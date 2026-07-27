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
    poll = lounge_post.poll
    next nil unless poll

    Polls::PayloadBuilder.new(poll: poll, current_user: options[:current_user]).call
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
    bookmarked_ids = options[:bookmarked_lounge_post_ids_by_current_user]
    next bookmarked_ids.key?(lounge_post.id) if bookmarked_ids

    lounge_post.bookmarked_by?(options[:current_user])
  end

  field :can_bookmark do |lounge_post, options|
    lounge_post.bookmarkable_by?(options[:current_user])
  end

  field :subscribed do |lounge_post, options|
    subscribed_ids = options[:subscribed_lounge_post_ids_by_current_user]
    next subscribed_ids.key?(lounge_post.id) if subscribed_ids

    lounge_post.subscribed_by?(options[:current_user])
  end

  field :can_subscribe do |lounge_post, options|
    lounge_post.subscribable_by?(options[:current_user])
  end

  field :can_report do |lounge_post, options|
    lounge_post.reportable_by?(options[:current_user])
  end

  field :mentioned_users do |lounge_post, options|
    mentioned_users = options[:mentioned_users_by_lounge_post_id]
    next mentioned_users.fetch(lounge_post.id, []) if mentioned_users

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
