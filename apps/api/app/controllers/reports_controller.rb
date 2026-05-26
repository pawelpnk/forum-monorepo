class ReportsController < ApplicationController
  before_action :authenticate_user!

  def create
    report = Reports::CreateService.new(
      reporter: current_user,
      attributes: report_params.to_h.symbolize_keys
    ).call

    render_payload(
      {
        report: serialize_as_hash(
          blueprint: ContentReportBlueprint,
          value: report
        )
      },
      status: :created
    )
  end

  private

  def report_params
    params.require(:report).permit(:reportable_type, :reportable_id, :reason)
  end
end
