class CreateNotifications < ActiveRecord::Migration[8.0]
  def up
    execute <<~SQL
      CREATE TYPE notification_kind AS ENUM ('mention')
    SQL

    create_table :notifications do |t|
      t.references :recipient, null: false, foreign_key: { to_table: :users }
      t.references :actor, null: false, foreign_key: { to_table: :users }
      t.string :notifiable_type, null: false
      t.bigint :notifiable_id, null: false
      t.column :kind, :notification_kind, null: false
      t.datetime :read_at
      t.jsonb :metadata, null: false, default: {}

      t.timestamps
    end

    add_index :notifications, [ :recipient_id, :read_at ]
    add_index :notifications, [ :recipient_id, :created_at ]
    add_index :notifications, [ :notifiable_type, :notifiable_id ]
    add_index :notifications,
              [ :recipient_id, :actor_id, :notifiable_type, :notifiable_id, :kind ],
              unique: true,
              name: 'index_notifications_on_unique_mention_target'
  end

  def down
    drop_table :notifications

    execute <<~SQL
      DROP TYPE notification_kind
    SQL
  end
end
