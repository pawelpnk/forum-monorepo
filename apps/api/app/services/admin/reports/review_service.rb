module Admin
  module Reports
    class ReviewService
      def initialize(admin:, report_id:, resolution_note:)
        @admin = admin
        @report_id = report_id
        @resolution_note = resolution_note
      end

      def call
        find_report
        raise_unless_pending!
        mark_reviewed!

        report
      end

      private

      attr_reader :admin, :report_id, :resolution_note, :report

      def find_report
        @report = ContentReport.find(report_id)
      end

      def raise_unless_pending!
        return if report.pending?

        raise ForbiddenError, 'Report has already been reviewed'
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
