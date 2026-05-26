module Admin
  module Reports
    class DeleteReportableService
      DEFAULT_RESOLUTION_NOTE = 'Content deleted'.freeze

      def initialize(admin:, report_id:, resolution_note:)
        @admin = admin
        @report_id = report_id
        @resolution_note = resolution_note.presence || DEFAULT_RESOLUTION_NOTE
      end

      def call
        find_report
        find_reportable
        destroy_reportable
        mark_reviewed!

        report
      end

      private

      attr_reader :admin, :report_id, :resolution_note, :report, :reportable

      def find_report
        @report = ContentReport.find(report_id)
      end

      def find_reportable
        @reportable = report.reportable
      end

      def destroy_reportable
        reportable&.destroy!
        report.association(:reportable).reset
      end

      def mark_reviewed!
        report.update!(
          status: 'reviewed',
          reviewed_by: admin,
          reviewed_at: Time.current,
          resolution_note: resolution_note
        )
      end
    end
  end
end
