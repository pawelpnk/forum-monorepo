RSpec.describe 'Games', type: :request do
  before do
    GameScore.delete_all
  end

  describe 'GET /games' do
    subject(:perform_request) { get '/games', headers: headers }

    let(:headers) { {} }
    let(:user) { create(:user) }
    let(:snake_score) { create(:game_score, user: user, game_key: 'snake', score: 1200) }
    let(:tetris_score) { create(:game_score, :tetris, user: user, score: 900) }
    let(:expected_game_keys) do
      %w[
        snake
        tetris
        breakout
        dx_ball
        dino_runner
        twenty_forty_eight
        minesweeper_easy
        minesweeper_medium
        minesweeper_hard
        spider_solitaire_easy
        spider_solitaire_medium
        spider_solitaire_hard
      ]
    end

    context 'when guest' do
      it 'returns game summaries' do
        snake_score
        tetris_score

        perform_request

        expect(response).to have_http_status(:ok)
        expect(response_json['games'].pluck('game_key')).to eq(expected_game_keys)
        expect(response_json['games'].first).to include('leaderboard', 'personal_best')
      end
    end
  end

  describe 'GET /games/:game_key/leaderboard' do
    subject(:perform_request) { get "/games/#{game_key}/leaderboard", params: params, headers: headers }

    let(:game_key) { 'snake' }
    let(:params) { {} }
    let(:headers) { {} }
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:score) { create(:game_score, user: user, game_key: game_key, score: 1200) }
    let(:other_score) { create(:game_score, user: other_user, game_key: game_key, score: 900) }

    context 'when guest' do
      it 'returns leaderboard' do
        score
        other_score

        perform_request

        expect(response).to have_http_status(:ok)
        expect(response_json['game_key']).to eq('snake')
        expect(response_json['leaderboard'].first).to include('rank' => 1, 'score' => 1200)
      end
    end

    context 'when authenticated' do
      let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }

      it 'returns personal best' do
        score
        other_score

        perform_request

        expect(response_json['personal_best']).to include('score' => 1200, 'rank' => 1)
      end
    end

    context 'with invalid game key' do
      let(:game_key) { 'pong' }

      it 'returns not found' do
        perform_request

        expect_api_error(code: 'not_found', status: :not_found)
      end
    end
  end

  describe 'POST /games/:game_key/scores' do
    subject(:perform_request) { post "/games/#{game_key}/scores", params: request_params, headers: headers }

    let(:game_key) { 'snake' }
    let(:user) { create(:user) }
    let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:request_params) do
      {
        score: {
          score: 1200,
          duration_ms: 90_000,
          metadata: {
            length: 8,
            board_width: 20,
            board_height: 20
          }
        }
      }
    end

    context 'when guest' do
      let(:headers) { {} }

      it 'returns unauthorized' do
        perform_request

        expect(response).to have_http_status(:unauthorized)
      end
    end

    context 'when authenticated' do
      it 'submits score' do
        expect { perform_request }.to change(GameScore, :count).by(1)
        expect(response).to have_http_status(:created)
      end

      it 'returns score, leaderboard, and personal best' do
        perform_request

        expect(response_json['score']).to include('game_key' => 'snake', 'score' => 1200)
        expect(response_json['leaderboard'].first).to include('score' => 1200)
        expect(response_json['personal_best']).to include('score' => 1200, 'rank' => 1)
      end
    end

    context 'with invalid score' do
      let(:request_params) { { score: { score: -1 } } }

      it 'returns validation error' do
        perform_request

        expect(response).to have_http_status(:unprocessable_entity)
        expect(response_json['error']).to include('code' => 'validation_error')
      end
    end
  end
end
