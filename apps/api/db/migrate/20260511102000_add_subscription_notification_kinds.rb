class AddSubscriptionNotificationKinds < ActiveRecord::Migration[8.0]
  def up
    execute <<~SQL
      ALTER TYPE notification_kind ADD VALUE IF NOT EXISTS 'topic_subscription'
    SQL

    execute <<~SQL
      ALTER TYPE notification_kind ADD VALUE IF NOT EXISTS 'lounge_post_subscription'
    SQL
  end

  def down
    # PostgreSQL does not support removing enum values without rebuilding the type.
  end
end
