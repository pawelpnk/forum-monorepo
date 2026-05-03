class CreateReactions < ActiveRecord::Migration[8.0]
  def up
    execute <<~SQL
      CREATE TYPE reaction_kind AS ENUM ('like', 'dislike')
    SQL

    create_table :reactions do |t|
      t.references :user, null: false, foreign_key: true
      t.string :reactable_type, null: false
      t.bigint :reactable_id, null: false
      t.column :kind, :reaction_kind, null: false

      t.timestamps
    end

    add_index :reactions, [ :user_id, :reactable_type, :reactable_id ], unique: true, name: 'index_reactions_on_user_and_reactable'
    add_index :reactions, [ :reactable_type, :reactable_id ]
  end

  def down
    drop_table :reactions

    execute <<~SQL
      DROP TYPE reaction_kind
    SQL
  end
end
