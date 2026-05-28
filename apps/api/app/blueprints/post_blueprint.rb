class PostBlueprint < Blueprinter::Base
  identifier :id

  fields :body, :topic_id, :user_id, :created_at

  field :author do |post, _options|
    Users::IdentityPayloadBuilder.new(user: post.user).call
  end

  field :images do |post, _options|
    Media::ImagePayloadBuilder.new(attachments: post.images).call
  end

  field :poll do |post, options|
    next nil unless post.poll

    Polls::PayloadBuilder.new(poll: post.poll, current_user: options[:current_user]).call
  end

  field :can_edit do |post, options|
    post.editable_by?(options[:current_user])
  end

  field :can_delete do |_post, options|
    options[:current_user]&.admin? || false
  end

  field :reaction_score do |post, _options|
    post.reaction_score
  end

  field :my_reaction do |post, options|
    post.reaction_for(options[:current_user])
  end

  field :can_react do |post, options|
    post.reactable_by?(options[:current_user])
  end

  field :bookmarked do |post, options|
    post.bookmarked_by?(options[:current_user])
  end

  field :can_bookmark do |post, options|
    post.bookmarkable_by?(options[:current_user])
  end

  field :can_report do |post, options|
    post.reportable_by?(options[:current_user])
  end

  field :mentioned_users do |post, _options|
    post.mentioned_users.map do |user|
      {
        id: user.id,
        username: user.username
      }
    end
  end
end
