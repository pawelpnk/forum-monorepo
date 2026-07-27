module Games
  class GameKeyValidator
    def initialize(game_key:)
      @game_key = game_key.to_s
    end

    def call
      return if GameScore.valid_game_key?(game_key)

      raise ActiveRecord::RecordNotFound.new('Game not found', 'Game')
    end

    private

    attr_reader :game_key
  end
end
