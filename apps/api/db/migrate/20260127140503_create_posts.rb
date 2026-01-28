class CreatePosts < ActiveRecord::Migration[8.1]
  def change
    create_table :posts do |t|
      t.references :topic, null: false, foreign_key: true
      t.text :body

      t.timestamps
    end
  end
end
