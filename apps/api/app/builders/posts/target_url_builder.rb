module Posts
  class TargetUrlBuilder
    def initialize(post:)
      @post = post
    end

    def call
      "/topics/#{post.topic_id}/posts?page=#{page}#post-#{post.id}"
    end

    private

    attr_reader :post

    def page
      Posts::PageForPostQuery.new(post: post).call
    end
  end
end
