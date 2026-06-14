module Reports
  class CreateService
    def initialize(reporter:, attributes:)
      @reporter = reporter
      @attributes = attributes
    end

    def call
      find_reportable
      raise_if_reporting_own_content!
      build_report
      save_report!
      notify_admins

      report
    end

    private

    attr_reader :reporter, :attributes, :reportable, :report

    def find_reportable
      @reportable = reportable_class.find(reportable_id)
    end

    def reportable_class
      type = attributes[:reportable_type].to_s
      raise_not_found! unless ContentReport.allowed_reportable_type?(type)

      type.constantize
    end

    def reportable_id
      attributes[:reportable_id]
    end

    def raise_if_reporting_own_content!
      return unless reportable.user_id == reporter.id

      raise ForbiddenError, 'You cannot report your own content'
    end

    def build_report
      @report = ContentReport.new(
        reporter: reporter,
        reportable_type: reportable.class.name,
        reportable_id: reportable.id,
        reportable: reportable,
        reportable_snapshot: reportable_snapshot,
        reason: attributes[:reason],
        status: 'pending'
      )
    end

    def reportable_snapshot
      Reports::ReportableSnapshotBuilder.new(reportable: reportable).call
    end

    def save_report!
      report.save!
    rescue ActiveRecord::RecordInvalid => e
      raise duplicate_report_error(e.record) if duplicate_report_error?(e.record)

      raise
    rescue ActiveRecord::RecordNotUnique
      raise duplicate_report_error(report)
    end

    def notify_admins
      User.admin.find_each do |admin|
        notification = admin.received_notifications.create!(
          actor: reporter,
          notifiable: report,
          kind: 'content_report',
          metadata: notification_metadata
        )
        Notifications::Publisher.publish_created(notification)
      end
    end

    def notification_metadata
      {
        report_id: report.id,
        reportable_type: report.reportable_type,
        reportable_id: report.reportable_id,
        target_type: 'admin_report'
      }
    end

    def raise_not_found!
      raise ActiveRecord::RecordNotFound.new('Reportable not found', 'Reportable')
    end

    def duplicate_report_error?(record)
      record.errors.added?(:reporter_id, :taken, value: reporter.id) ||
        record.errors[:reporter_id].include?('has already reported this content')
    end

    def duplicate_report_error(record)
      ValidationError.new(
        'You have already reported this content',
        details: duplicate_report_details(record)
      )
    end

    def duplicate_report_details(record)
      details = record.errors.to_hash(true)
      return details if details.present?

      { reporter_id: [ 'Reporter has already reported this content' ] }
    end
  end
end
