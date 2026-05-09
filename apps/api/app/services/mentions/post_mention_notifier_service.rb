module Mentions
  class PostMentionNotifierService
    def initialize(post:)
      @post = post
    end

    def call
      Mentions::MentionNotifierService.new(notifiable: post).call
    end

    private

    attr_reader :post
  end
end
