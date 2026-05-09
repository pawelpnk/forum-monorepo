class CreateLoungePostsAndReplies < ActiveRecord::Migration[8.0]
  def change
    create_table :lounge_posts do |t|
      t.references :user, null: false, foreign_key: true
      t.text :body, null: false

      t.timestamps
    end

    create_table :lounge_replies do |t|
      t.references :lounge_post, null: false, foreign_key: true
      t.references :user, null: false, foreign_key: true
      t.text :body, null: false

      t.timestamps
    end
  end
end
