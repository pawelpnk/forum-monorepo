module Reports
  class CreateService
    def initialize(reporter:, attributes:)
      @reporter = reporter
      @attributes = attributes
    end

    def call
      find_reportable
      validate_report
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

    def validate_report
      Reports::CreateValidator.new(
        reporter: reporter,
        reportable: reportable
      ).call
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
      raise Reports::DuplicateReportError.new(record: e.record) if duplicate_report_error?(e.record)

      raise
    rescue ActiveRecord::RecordNotUnique
      raise Reports::DuplicateReportError.new(record: report)
    end

    def notify_admins
      Notifications::ContentReportNotifierService.new(
        report: report,
        actor: reporter
      ).call
    end

    def raise_not_found!
      raise ActiveRecord::RecordNotFound.new('Reportable not found', 'Reportable')
    end

    def duplicate_report_error?(record)
      record.errors.added?(:reporter_id, :taken, value: reporter.id) ||
        record.errors[:reporter_id].include?('has already reported this content')
    end
  end
end
