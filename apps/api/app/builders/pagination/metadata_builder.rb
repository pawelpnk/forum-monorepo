module Pagination
  class MetadataBuilder
    def initialize(scope:, page:, per_page:)
      @scope = scope
      @page = page
      @per_page = per_page
    end

    def call
      find_total_count
      calculate_total_pages
      build_payload
    end

    private

    attr_reader :scope, :page, :per_page, :total_count, :total_pages

    def find_total_count
      @total_count = scope.count
    end

    def calculate_total_pages
      @total_pages = (total_count.to_f / per_page).ceil
    end

    def build_payload
      {
        page: page,
        per_page: per_page,
        total_pages: total_pages,
        total_count: total_count,
        has_next_page: page < total_pages,
        has_prev_page: page > 1
      }
    end
  end
end
