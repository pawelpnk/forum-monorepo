class SearchController < ApplicationController
  def index
    render_payload(
      {
        query: query,
        results: Search::GlobalQuery.new(query: query, limit: params[:limit]).call
      }
    )
  end

  private

  def query
    params[:q].to_s
  end
end
