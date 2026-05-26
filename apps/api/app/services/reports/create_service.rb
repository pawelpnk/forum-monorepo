module Reports
  class CreateService
    def initialize(reporter:, attributes:)
      @reporter = reporter
      @attributes = attributes
    end

    def call
      find_reportable
      raise_if_reporting_own_content!
      find_or_initialize_report
      raise_if_duplicate_pending_report!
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

    def find_or_initialize_report
      @report = ContentReport.find_or_initialize_by(
        reporter: reporter,
        reportable_type: reportable.class.name,
        reportable_id: reportable.id,
        status: 'pending'
      )
      report.reason = attributes[:reason]
      report.reportable = reportable
    end

    def raise_if_duplicate_pending_report!
      return unless report.persisted?

      raise ForbiddenError, 'You already reported this content'
    end

    def save_report!
      report.save!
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
  end
end
