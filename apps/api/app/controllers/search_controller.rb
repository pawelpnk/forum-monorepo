class SearchController < ApplicationController
  def index
    render_payload(Search::IndexResponseBuilder.new(query: params[:q], limit: params[:limit]).call)
  end
end
