class AddLoungeRepliesCountToLoungePosts < ActiveRecord::Migration[8.0]
  def up
    add_column :lounge_posts, :lounge_replies_count, :integer, null: false, default: 0

    execute <<~SQL.squish
      UPDATE lounge_posts
      SET lounge_replies_count = reply_counts.count
      FROM (
        SELECT lounge_post_id, COUNT(*) AS count
        FROM lounge_replies
        GROUP BY lounge_post_id
      ) AS reply_counts
      WHERE reply_counts.lounge_post_id = lounge_posts.id
    SQL
  end

  def down
    remove_column :lounge_posts, :lounge_replies_count
  end
end
