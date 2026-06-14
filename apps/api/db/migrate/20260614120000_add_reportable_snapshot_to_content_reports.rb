class AddReportableSnapshotToContentReports < ActiveRecord::Migration[8.0]
  def change
    add_column :content_reports, :reportable_snapshot, :jsonb
  end
end
