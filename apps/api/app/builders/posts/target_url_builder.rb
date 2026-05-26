module Posts
  class TargetUrlBuilder
    def initialize(post:)
      @post = post
    end

    def call
      build_url
    end

    private

    attr_reader :post

    def build_url
      "/topics/#{post.topic_id}/posts?page=#{page}#post-#{post.id}"
    end

    def page
      @page ||= Posts::PageForPostQuery.new(post: post).call
    end
  end
end
