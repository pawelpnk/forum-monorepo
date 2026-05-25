module Pagination
  class Params
    DEFAULT_PAGE = 1
    MAX_PER_PAGE = 50

    def initialize(params:, default_per_page:)
      @params = params
      @default_per_page = default_per_page
    end

    def call
      {
        page: page,
        per_page: per_page
      }
    end

    private

    attr_reader :params, :default_per_page

    def page
      value = params[:page].to_i

      value.positive? ? value : DEFAULT_PAGE
    end

    def per_page
      value = params[:per_page].to_i
      value = default_per_page unless value.positive?

      [ value, MAX_PER_PAGE ].min
    end
  end
end
