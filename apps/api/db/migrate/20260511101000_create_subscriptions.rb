class CreateSubscriptions < ActiveRecord::Migration[8.0]
  def change
    create_table :subscriptions do |t|
      t.references :user, null: false, foreign_key: true
      t.string :subscribable_type, null: false
      t.bigint :subscribable_id, null: false
      t.datetime :last_seen_at
      t.integer :last_seen_record_id

      t.timestamps
    end

    add_index :subscriptions,
              [ :user_id, :subscribable_type, :subscribable_id ],
              unique: true
    add_index :subscriptions, [ :subscribable_type, :subscribable_id ]
  end
end
