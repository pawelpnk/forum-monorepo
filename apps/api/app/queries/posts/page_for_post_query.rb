module Posts
  class PageForPostQuery
    def initialize(post:)
      @post = post
    end

    def call
      find_position
      calculate_page
    end

    private

    attr_reader :post, :position

    def find_position
      @position = Post
                  .where(topic_id: post.topic_id)
                  .where('id <= ?', post.id)
                  .count
    end

    def calculate_page
      ((position - 1) / per_page) + 1
    end

    def per_page
      PaginatedListQuery::DEFAULT_PER_PAGE
    end
  end
end
