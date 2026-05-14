class CreateBookmarks < ActiveRecord::Migration[8.0]
  def change
    create_table :bookmarks do |t|
      t.references :user, null: false, foreign_key: true
      t.string :bookmarkable_type, null: false
      t.bigint :bookmarkable_id, null: false

      t.timestamps
    end

    add_index :bookmarks,
              [ :user_id, :bookmarkable_type, :bookmarkable_id ],
              unique: true
    add_index :bookmarks, [ :bookmarkable_type, :bookmarkable_id ]
  end
end
