module Notifications
  class ContentReportNotifierService
    def initialize(report:, actor:)
      @report = report
      @actor = actor
    end

    def call
      User.admin.find_each do |admin|
        notification = admin.received_notifications.create!(
          actor: actor,
          notifiable: report,
          kind: 'content_report',
          metadata: notification_metadata
        )

        Notifications::Publisher.publish_created(notification)
      end
    end

    private

    attr_reader :report, :actor

    def notification_metadata
      @notification_metadata ||= {
        report_id: report.id,
        reportable_type: report.reportable_type,
        reportable_id: report.reportable_id,
        target_type: 'admin_report'
      }
    end
  end
end
