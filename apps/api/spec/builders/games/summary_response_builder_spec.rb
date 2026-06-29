RSpec.describe Games::SummaryResponseBuilder do
  describe '#call' do
    subject(:result) { builder.call }

    let(:builder) { described_class.new(user: user) }
    let(:user) { create(:user) }
    let(:snake_score) { create(:game_score, user: user, game_key: 'snake', score: 1200) }
    let(:tetris_score) { create(:game_score, :tetris, user: user, score: 900) }

    before do
      GameScore.delete_all
    end

    it 'returns all game keys' do
      expect(result[:games].pluck(:game_key)).to eq(%w[snake tetris])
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

    it 'uses the summary default leaderboard limit' do
      expected_scores = [ 1200, 1199, 1198, 1197, 1196 ]
      (expected_scores + [ 1195 ]).each do |score|
        create(:game_score, user: create(:user), game_key: 'snake', score: score)
      end

      snake_summary = result[:games].find { |summary| summary[:game_key] == 'snake' }

      expect(snake_summary[:leaderboard].pluck(:score)).to eq(expected_scores)
    end
  end
end
