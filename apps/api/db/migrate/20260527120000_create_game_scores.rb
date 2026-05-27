class CreateGameScores < ActiveRecord::Migration[8.1]
  def change
    create_table :game_scores do |t|
      t.references :user, null: false, foreign_key: true
      t.string :game_key, null: false
      t.integer :score, null: false
      t.integer :duration_ms
      t.jsonb :metadata, null: false, default: {}

      t.timestamps
    end

    add_index :game_scores, :game_key
    add_index :game_scores, :score
    add_index :game_scores, :created_at
    add_index :game_scores, [ :game_key, :score, :created_at ], order: { score: :desc, created_at: :asc }
  end
end
