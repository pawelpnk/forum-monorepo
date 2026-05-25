module Topics
  class PaginatedListQuery
    def initialize(category:, page:, per_page:)
      @category = category
      @page = page
      @per_page = per_page
    end

    def call
      scope.offset(offset).limit(per_page)
    end

    def scope
      category.topics.order(:id)
    end

    private

    attr_reader :category, :page, :per_page

    def offset
      (page - 1) * per_page
    end
  end
end
