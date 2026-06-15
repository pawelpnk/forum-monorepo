RSpec.describe Games::PersonalBestQuery do
  describe '#call' do
    subject(:result) { query.call }

    let(:query) { described_class.new(user: user, game_key: game_key) }
    let(:game_key) { 'snake' }
    let(:base_time) { Time.zone.parse('2026-06-17 12:00:00') }
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:third_user) { create(:user) }
    let(:personal_best) { create(:game_score, user: user, game_key: game_key, score: 800, created_at: base_time) }
    let(:personal_lower_score) { create(:game_score, user: user, game_key: game_key, score: 400, created_at: base_time - 1.minute) }
    let(:higher_score) { create(:game_score, user: other_user, game_key: game_key, score: 1200, created_at: base_time) }

    before do
      GameScore.delete_all
    end

    before do
      GameScore.delete_all
    end

    context 'without score' do
      it 'returns nil' do
        expect(result).to be_nil
      end
    end

    context 'with scores' do
      it 'returns best score for user' do
        personal_lower_score
        personal_best

        expect(result).to include(
          score: 800,
          rank: 1,
          achieved_at: personal_best.created_at
        )
      end

      it 'returns rank' do
        higher_score
        personal_best

        expect(result).to include(
          score: 800,
          rank: 2
        )
      end

      it 'ranks against best score per other user' do
        create(:game_score, user: other_user, game_key: game_key, score: 100)
        create(:game_score, user: other_user, game_key: game_key, score: 1200)
        personal_best

        expect(result).to include(
          score: 800,
          rank: 2
        )
      end

      it 'ignores scores from other games' do
        create(:game_score, :tetris, user: other_user, score: 10_000)
        personal_best

        expect(result).to include(
          score: 800,
          rank: 1
        )
      end
    end

    context 'when scores tie' do
      let(:personal_best) do
        create(
          :game_score,
          user: user,
          game_key: game_key,
          score: 800,
          created_at: base_time
        )
      end

      let(:later_equal_score) do
        create(
          :game_score,
          user: other_user,
          game_key: game_key,
          score: 800,
          created_at: base_time + 1.minute
        )
      end

      let(:earlier_equal_score) do
        create(
          :game_score,
          user: third_user,
          game_key: game_key,
          score: 800,
          created_at: base_time - 1.minute
        )
      end

      let(:lower_id_equal_score) do
        create(
          :game_score,
          user: other_user,
          game_key: game_key,
          score: 800,
          created_at: base_time
        )
      end

      it 'ranks earlier equal score higher' do
        earlier_equal_score
        later_equal_score
        personal_best

        expect(result).to include(
          score: 800,
          rank: 2
        )
      end

      it 'ranks lower id higher when score and timestamp tie' do
        lower_id_equal_score
        personal_best

        expect(result).to include(
          score: 800,
          rank: 2
        )
      end
    end

    context 'without user' do
      let(:user) { nil }

      it 'returns nil' do
        expect(result).to be_nil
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
