class SearchController < ApplicationController
  def index
    render_payload(
      {
        query: query,
        results: Search::GlobalQuery.new(query: query, limit: params[:limit]).call
      }
    )
  rescue Search::GlobalQuery::Unavailable
    render json: {
      error: error_schema(
        code: 'search_unavailable',
        message: 'Search is temporarily unavailable',
        details: {}
      )
    }, status: :service_unavailable
  end

  private

  def query
    params[:q].to_s
  end
end
