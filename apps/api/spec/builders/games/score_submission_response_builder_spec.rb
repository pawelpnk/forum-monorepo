RSpec.describe Games::ScoreSubmissionResponseBuilder do
  describe '#call' do
    subject(:result) { builder.call }

    let(:builder) { described_class.new(score: score, user: user) }
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:score) { create(:game_score, :tetris, user: user, score: 1500, metadata: { lines: 12, level: 3 }) }
    let(:other_score) { create(:game_score, :tetris, user: other_user, score: 1000) }

    before do
      GameScore.delete_all
    end

    it 'returns score payload' do
      payload = result[:score]

      expect(payload).to include(id: score.id, game_key: 'tetris', score: 1500)
      expect(payload).to include(duration_ms: score.duration_ms, metadata: { 'lines' => 12, 'level' => 3 })
      expect(payload[:created_at]).to eq(score.created_at)
    end

    it 'returns leaderboard for score game key' do
      other_score

      expect(result[:leaderboard].pluck(:score)).to eq([ 1500, 1000 ])
    end

    it 'returns personal best for user' do
      other_score

      expect(result[:personal_best]).to include(
        score: 1500,
        rank: 1,
        achieved_at: score.created_at
      )
    end
  end
end
