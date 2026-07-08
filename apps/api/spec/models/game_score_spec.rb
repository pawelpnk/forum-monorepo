RSpec.describe GameScore, type: :model do
  describe 'validations' do
    subject(:game_score) { build(:game_score, attributes) }

    let(:attributes) { {} }

    it 'is valid with valid attributes' do
      expect(game_score).to be_valid
    end

    it 'accepts the dino runner game key' do
      expect(build(:game_score, game_key: 'dino_runner')).to be_valid
    end

    context 'with invalid game key' do
      let(:attributes) { { game_key: 'pong' } }

      it 'is invalid' do
        expect(game_score).not_to be_valid
      end
    end

    context 'with negative score' do
      let(:attributes) { { score: -1 } }

      it 'is invalid' do
        expect(game_score).not_to be_valid
      end
    end

    context 'with negative duration' do
      let(:attributes) { { duration_ms: -1 } }

      it 'is invalid' do
        expect(game_score).not_to be_valid
      end
    end

    context 'without user' do
      let(:attributes) { { user: nil } }

      it 'is invalid' do
        expect(game_score).not_to be_valid
      end
    end

    context 'with non-object metadata' do
      let(:attributes) { { metadata: [] } }

      it 'is invalid' do
        expect(game_score).not_to be_valid
      end
    end
  end
end
