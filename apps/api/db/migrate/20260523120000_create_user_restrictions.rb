class CreateUserRestrictions < ActiveRecord::Migration[8.1]
  def change
    create_table :user_restrictions do |t|
      t.references :user, null: false, foreign_key: true
      t.references :moderator, null: false, foreign_key: { to_table: :users }
      t.string :kind, null: false
      t.text :reason
      t.datetime :starts_at, null: false
      t.datetime :expires_at
      t.datetime :revoked_at
      t.references :revoked_by, foreign_key: { to_table: :users }
      t.jsonb :metadata, null: false, default: {}

      t.timestamps
    end

    add_index :user_restrictions, :kind
    add_index :user_restrictions, [ :user_id, :kind, :revoked_at ]
    add_index :user_restrictions, [ :starts_at, :expires_at ]
  end
end
