class CreateTopics < ActiveRecord::Migration[8.1]
  def change
    create_table :topics do |t|
      t.references :category, null: false, foreign_key: true
      t.string :title

      t.timestamps
    end
  end
end
