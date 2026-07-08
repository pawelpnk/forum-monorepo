class GameScore < ApplicationRecord
  GAME_KEYS = %w[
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
  ].freeze

  belongs_to :user

  validates :game_key, inclusion: { in: GAME_KEYS }
  validates :score, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :duration_ms, numericality: { only_integer: true, greater_than_or_equal_to: 0 }, allow_nil: true
  validate :metadata_must_be_object

  def self.valid_game_key?(game_key)
    GAME_KEYS.include?(game_key.to_s)
  end

  private

  def metadata_must_be_object
    return if metadata.is_a?(Hash)

    errors.add(:metadata, 'must be an object')
  end
end
