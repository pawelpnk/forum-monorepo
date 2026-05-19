class CreateMessaging < ActiveRecord::Migration[8.1]
  def up
    execute <<~SQL
      CREATE TYPE conversation_kind AS ENUM ('direct', 'room')
    SQL

    execute <<~SQL
      CREATE TYPE message_reaction_kind AS ENUM ('heart')
    SQL

    execute <<~SQL
      ALTER TYPE notification_kind ADD VALUE IF NOT EXISTS 'message'
    SQL

    create_table :conversations do |t|
      t.column :kind, :conversation_kind, null: false
      t.string :title
      t.references :created_by, null: false, foreign_key: { to_table: :users }
      t.bigint :last_message_id

      t.timestamps
    end

    add_index :conversations, :last_message_id
    add_index :conversations, :updated_at

    create_table :conversation_memberships do |t|
      t.references :conversation, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.bigint :last_read_message_id
      t.datetime :last_read_at

      t.timestamps
    end

    add_index :conversation_memberships, [ :conversation_id, :user_id ], unique: true
    add_index :conversation_memberships, :last_read_message_id

    create_table :messages do |t|
      t.references :conversation, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.text :body, null: false

      t.timestamps
    end

    add_index :messages, [ :conversation_id, :id ]

    add_foreign_key :conversations, :messages, column: :last_message_id
    add_foreign_key :conversation_memberships, :messages, column: :last_read_message_id

    create_table :message_reactions do |t|
      t.references :message, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.column :kind, :message_reaction_kind, null: false

      t.timestamps
    end

    add_index :message_reactions, [ :message_id, :user_id, :kind ], unique: true
  end

  def down
    remove_foreign_key :conversation_memberships, column: :last_read_message_id
    remove_foreign_key :conversations, column: :last_message_id

    drop_table :message_reactions
    drop_table :messages
    drop_table :conversation_memberships
    drop_table :conversations

    execute <<~SQL
      DROP TYPE message_reaction_kind
    SQL

    execute <<~SQL
      DROP TYPE conversation_kind
    SQL

    # PostgreSQL does not support removing enum values without rebuilding the type.
  end
end
