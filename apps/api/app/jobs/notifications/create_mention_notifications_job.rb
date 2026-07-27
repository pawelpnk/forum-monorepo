module Notifications
  class CreateMentionNotificationsJob
    include Sidekiq::Job

    def perform(record_type, record_id)
      notifiable = mentionable_scope(record_type).find(record_id)

      Mentions::MentionNotifierService.new(notifiable: notifiable).call
    end

    private

    def mentionable_scope(record_type)
      case record_type
      when 'Post'
        Post.includes(:user, :topic)
      when 'LoungePost'
        LoungePost.includes(:user)
      when 'LoungeReply'
        LoungeReply.includes(:user, :lounge_post)
      else
        raise ActiveRecord::RecordNotFound.new("Unknown mentionable #{record_type}", record_type)
      end
    end
  end
end
