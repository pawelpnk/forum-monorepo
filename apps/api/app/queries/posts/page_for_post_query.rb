module Posts
  class PageForPostQuery
    def initialize(post:, per_page: PaginatedListQuery::DEFAULT_PER_PAGE)
      @post = post
      @per_page = per_page
    end

    def call
      find_position
      calculate_page
    end

    private

    attr_reader :post, :per_page, :position

    def find_position
      @position = post.topic.posts.where('id <= ?', post.id).count
    end

    def calculate_page
      ((position - 1) / per_page) + 1
    end
  end
end
