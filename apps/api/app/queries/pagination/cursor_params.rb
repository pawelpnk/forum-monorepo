module Pagination
  class CursorParams
    MAX_LIMIT = 50

    def initialize(params:, default_limit:)
      @params = params
      @default_limit = default_limit
    end

    def call
      {
        before_id: before_id,
        limit: limit
      }
    end

    private

    attr_reader :params, :default_limit

    def before_id
      value = params[:before_id].to_i

      value.positive? ? value : nil
    end

    def limit
      value = params[:limit].to_i
      value = default_limit unless value.positive?

      [ value, MAX_LIMIT ].min
    end
  end
end
