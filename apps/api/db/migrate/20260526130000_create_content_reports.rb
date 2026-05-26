class CreateContentReports < ActiveRecord::Migration[8.0]
  def up
    execute <<~SQL
      ALTER TYPE notification_kind ADD VALUE IF NOT EXISTS 'content_report'
    SQL

    create_table :content_reports do |t|
      t.references :reporter, null: false, foreign_key: { to_table: :users }
      t.string :reportable_type, null: false
      t.bigint :reportable_id, null: false
      t.string :status, null: false, default: 'pending'
      t.text :reason
      t.references :reviewed_by, foreign_key: { to_table: :users }
      t.datetime :reviewed_at
      t.text :resolution_note

      t.timestamps
    end

    add_index :content_reports, [ :reportable_type, :reportable_id ]
    add_index :content_reports, :status
    add_index :content_reports,
              [ :reporter_id, :reportable_type, :reportable_id ],
              unique: true,
              where: "status = 'pending'",
              name: 'index_content_reports_on_unique_pending_report'
  end

  def down
    drop_table :content_reports
  end
end
