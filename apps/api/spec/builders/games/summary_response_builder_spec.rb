RSpec.describe Games::SummaryResponseBuilder do
  describe '#call' do
    subject(:result) { builder.call }

    let(:builder) { described_class.new(user: user, game_keys: game_keys, limit: limit) }
    let(:user) { create(:user) }
    let(:game_keys) { GameScore::GAME_KEYS }
    let(:limit) { 5 }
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

    before do
      GameScore.delete_all
    end

    it 'returns all game keys' do
      expect(result[:games].pluck(:game_key)).to eq(expected_game_keys)
    end

    it 'returns leaderboard for each game' do
      snake_score
      tetris_score

      snake_summary = result[:games].find { |summary| summary[:game_key] == 'snake' }
      tetris_summary = result[:games].find { |summary| summary[:game_key] == 'tetris' }

      expect(snake_summary[:leaderboard].first).to include(score: 1200)
      expect(tetris_summary[:leaderboard].first).to include(score: 900)
    end

    it 'returns personal best for each game' do
      snake_score
      tetris_score

      snake_summary = result[:games].find { |summary| summary[:game_key] == 'snake' }
      tetris_summary = result[:games].find { |summary| summary[:game_key] == 'tetris' }

      expect(snake_summary[:personal_best]).to include(score: 1200, rank: 1)
      expect(tetris_summary[:personal_best]).to include(score: 900, rank: 1)
    end

    context 'with limit' do
      let(:limit) { 1 }
      let(:other_user) { create(:user) }
      let(:lower_score) { create(:game_score, user: other_user, game_key: 'snake', score: 800) }

      it 'respects summary limit' do
        snake_score
        lower_score

        snake_summary = result[:games].find { |summary| summary[:game_key] == 'snake' }

        expect(snake_summary[:leaderboard].pluck(:score)).to eq([ 1200 ])
      end
    end
  end
end
