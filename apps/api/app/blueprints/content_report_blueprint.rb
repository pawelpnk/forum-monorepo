class ContentReportBlueprint < Blueprinter::Base
  identifier :id

  fields :status, :reportable_type, :reportable_id, :reason, :created_at

  view :admin do
    fields :reviewed_at, :resolution_note

    field :reporter do |report, _options|
      Users::IdentityPayloadBuilder.new(user: report.reporter, include_avatar: false).call
    end

    field :reviewed_by do |report, _options|
      reviewer = report.reviewed_by
      next nil unless reviewer

      {
        id: reviewer.id,
        username: reviewer.username,
        role: reviewer.role,
        online: reviewer.online?
      }
    end

    field :reportable do |report, _options|
      Reports::ReportablePayloadBuilder.new(report: report).call
    end
  end
end
