class AddReplyNotificationKind < ActiveRecord::Migration[8.0]
  def up
    execute <<~SQL
      ALTER TYPE notification_kind ADD VALUE IF NOT EXISTS 'reply'
    SQL
  end

  def down
    # PostgreSQL does not support removing enum values without rebuilding the type.
  end
end
