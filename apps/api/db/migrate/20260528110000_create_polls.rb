class CreatePolls < ActiveRecord::Migration[8.0]
  def change
    create_table :polls do |t|
      t.string :pollable_type, null: false
      t.bigint :pollable_id, null: false
      t.string :question, null: false
      t.datetime :closes_at

      t.timestamps
    end

    create_table :poll_options do |t|
      t.references :poll, null: false, foreign_key: true
      t.string :body, null: false
      t.integer :position, null: false

      t.timestamps
    end

    create_table :poll_votes do |t|
      t.references :poll, null: false, foreign_key: true
      t.references :poll_option, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true

      t.timestamps
    end

    add_index :polls, [ :pollable_type, :pollable_id ], unique: true
    add_index :poll_options, [ :poll_id, :position ]
    add_index :poll_votes, [ :poll_id, :user_id ], unique: true
  end
end
