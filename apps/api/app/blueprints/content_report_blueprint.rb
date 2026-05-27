class ContentReportBlueprint < Blueprinter::Base
  identifier :id

  fields :status, :reportable_type, :reportable_id, :reason, :created_at

  view :admin do
    fields :reviewed_at, :resolution_note

    field :reporter do |report, _options|
      Users::IdentityPayloadBuilder.new(user: report.reporter).call
    end

    field :reviewed_by do |report, _options|
      next nil unless report.reviewed_by

      {
        id: report.reviewed_by.id,
        username: report.reviewed_by.username,
        role: report.reviewed_by.role,
        online: report.reviewed_by.online?
      }
    end

    field :reportable do |report, _options|
      Reports::ReportablePayloadBuilder.new(report: report).call
    end
  end
end
