class GamesController < ApplicationController
  def index
    render_payload(Games::SummaryResponseBuilder.new(user: current_user).call)
  end
end
