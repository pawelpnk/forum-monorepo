RSpec.describe Games::LeaderboardQuery do
  describe '#call' do
    subject(:result) { query.call }

    let(:query) { described_class.new(game_key: game_key, limit: limit) }
    let(:game_key) { 'snake' }
    let(:limit) { 10 }
    let(:first_user) { create(:user) }
    let(:second_user) { create(:user) }
    let(:third_user) { create(:user) }
    let(:first_user_lower_score) { create(:game_score, user: first_user, game_key: game_key, score: 200) }
    let(:first_user_best_score) { create(:game_score, user: first_user, game_key: game_key, score: 900) }
    let(:second_user_score) { create(:game_score, user: second_user, game_key: game_key, score: 1200) }
    let(:third_user_score) { create(:game_score, user: third_user, game_key: game_key, score: 900, created_at: 1.hour.ago) }

    before do
      GameScore.delete_all
    end

    it 'returns best score per user sorted by score descending' do
      first_user_lower_score
      first_user_best_score
      second_user_score

      expect(result).to eq([ second_user_score, first_user_best_score ])
    end

    it 'does not duplicate same user' do
      first_user_lower_score
      first_user_best_score

      expect(result).to eq([ first_user_best_score ])
    end

    context 'when scores tie' do
      it 'sorts by earliest achieved score' do
        first_user_best_score
        third_user_score

        expect(result).to eq([ third_user_score, first_user_best_score ])
      end
    end

    context 'with limit' do
      let(:limit) { 1 }

      it 'respects limit' do
        first_user_best_score
        second_user_score

        expect(result).to eq([ second_user_score ])
      end
    end

    context 'with invalid game key' do
      let(:game_key) { 'pong' }

      it 'raises not found' do
        expect { result }.to raise_error(ActiveRecord::RecordNotFound)
      end
    end
  end
end
