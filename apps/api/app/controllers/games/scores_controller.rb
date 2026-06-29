module Games
  class ScoresController < ApplicationController
    before_action :authenticate_user!

    def create
      response_payload = Games::Scores::CreateResponseService.new(
        user: current_user,
        game_key: params[:game_key],
        attributes: score_params.to_h.symbolize_keys
      ).call

      render_payload(response_payload, status: :created)
    end

    private

    def score_params
      params.require(:score).permit(:score, :duration_ms, metadata: {})
    end
  end
end
