module Notifications
  class CreateMentionNotificationsJob
    include Sidekiq::Job

    def perform(post_id)
      post = Post.includes(:user, :topic).find(post_id)

      Mentions::PostMentionNotifierService.new(post: post).call
    end
  end
end
