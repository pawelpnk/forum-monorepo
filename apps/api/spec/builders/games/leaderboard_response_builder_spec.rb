RSpec.describe Games::LeaderboardResponseBuilder do
  describe '#call' do
    subject(:result) { builder.call }

    let(:builder) { described_class.new(game_key: game_key, user: user, limit: limit) }
    let(:game_key) { 'snake' }
    let(:user) { create(:user) }
    let(:score_user) { user }
    let(:other_user) { create(:user) }
    let(:limit) { 10 }
    let(:user_score) { create(:game_score, user: score_user, game_key: game_key, score: 1200) }
    let(:other_score) { create(:game_score, user: other_user, game_key: game_key, score: 900) }

    before do
      GameScore.delete_all
    end

    it 'returns game key' do
      expect(result[:game_key]).to eq('snake')
    end

    it 'returns leaderboard payload' do
      user_score
      other_score

      item = result[:leaderboard].first

      expect(item).to include(rank: 1, score: 1200, duration_ms: user_score.duration_ms)
      expect(item[:achieved_at]).to eq(user_score.created_at)
    end

    it 'returns personal best' do
      user_score
      other_score

      expect(result[:personal_best]).to include(
        score: 1200,
        rank: 1,
        achieved_at: user_score.created_at
      )
    end

    context 'with limit' do
      let(:limit) { 1 }

      it 'respects limit' do
        user_score
        other_score

        expect(result[:leaderboard].pluck(:score)).to eq([ 1200 ])
      end
    end

    context 'when user is nil' do
      let(:user) { nil }
      let(:score_user) { create(:user) }

      it 'returns nil personal best' do
        user_score

        expect(result[:personal_best]).to be_nil
      end
    end
  end
end
