class CreateUserFollows < ActiveRecord::Migration[8.0]
  def change
    create_table :user_follows do |t|
      t.references :follower, null: false, foreign_key: { to_table: :users }, index: false
      t.references :followed, null: false, foreign_key: { to_table: :users }, index: false

      t.timestamps
    end

    add_index :user_follows, [ :follower_id, :followed_id ], unique: true
    add_index :user_follows, :followed_id
    add_index :user_follows, :follower_id
  end
end
