RSpec.describe Games::GameKeyValidator do
  describe '#call' do
    it 'does not raise for supported game keys' do
      GameScore::GAME_KEYS.each do |game_key|
        expect { described_class.new(game_key: game_key).call }.not_to raise_error
      end
    end

    it 'raises not found for an invalid game key' do
      expect { described_class.new(game_key: 'pong').call }
        .to raise_error(ActiveRecord::RecordNotFound, 'Game not found')
    end

    it 'converts nil game key to string and raises not found' do
      expect { described_class.new(game_key: nil).call }
        .to raise_error(ActiveRecord::RecordNotFound, 'Game not found')
    end
  end
end
