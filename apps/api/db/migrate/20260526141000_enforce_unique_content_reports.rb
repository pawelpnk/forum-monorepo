class EnforceUniqueContentReports < ActiveRecord::Migration[8.0]
  def up
    remove_duplicate_reports
    remove_index :content_reports, name: 'index_content_reports_on_unique_pending_report', if_exists: true

    add_index :content_reports,
              [ :reporter_id, :reportable_type, :reportable_id ],
              unique: true,
              name: 'index_content_reports_on_unique_reporter_reportable'
  end

  def down
    remove_index :content_reports, name: 'index_content_reports_on_unique_reporter_reportable', if_exists: true

    add_index :content_reports,
              [ :reporter_id, :reportable_type, :reportable_id ],
              unique: true,
              where: "status = 'pending'",
              name: 'index_content_reports_on_unique_pending_report'
  end

  private

  def remove_duplicate_reports
    execute <<~SQL.squish
      DELETE FROM content_reports
      WHERE id IN (
        SELECT id
        FROM (
          SELECT id,
                 ROW_NUMBER() OVER (
                   PARTITION BY reporter_id, reportable_type, reportable_id
                   ORDER BY created_at ASC, id ASC
                 ) AS duplicate_position
          FROM content_reports
        ) duplicate_reports
        WHERE duplicate_position > 1
      )
    SQL
  end
end
