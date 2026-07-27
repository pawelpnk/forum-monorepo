module Topics
  class PaginatedListQuery
    def initialize(category:, page:, per_page:)
      @category = category
      @page = page
      @per_page = per_page
    end

    def call
      {
        records: paginated_scope,
        pagination_scope: scope
      }
    end

    private

    attr_reader :category, :page, :per_page

    def paginated_scope
      scope.offset(offset).limit(per_page)
    end

    def scope
      category.topics.order(:id)
    end

    def offset
      (page - 1) * per_page
    end
  end
end
