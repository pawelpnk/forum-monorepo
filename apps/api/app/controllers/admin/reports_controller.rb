module Admin
  class ReportsController < ApplicationController
    before_action :authenticate_admin!

    def index
      reports = Admin::Reports::ListQuery.new(status: params[:status]).call

      render_payload(
        {
          reports: serialize_reports(reports)
        }
      )
    end

    def show
      render_report(report)
    end

    def pending_count
      render_payload({ pending_count: ContentReport.pending.count })
    end

    def review
      reviewed_report = Admin::Reports::ReviewService.new(
        admin: current_user,
        report_id: params[:id],
        resolution_note: review_params[:resolution_note]
      ).call

      render_report(reviewed_report)
    end

    def delete_reportable
      reviewed_report = Admin::Reports::DeleteReportableService.new(
        admin: current_user,
        report_id: params[:id],
        resolution_note: review_params[:resolution_note]
      ).call

      render_report(reviewed_report)
    end

    private

    def report
      @report ||= Admin::Reports::FindQuery.new(id: params[:id]).call
    end

    def review_params
      params.fetch(:report, {}).permit(:resolution_note)
    end

    def render_report(report)
      render_payload({ report: serialize_reports(report) })
    end

    def serialize_reports(value)
      serialize_as_hash(
        blueprint: ContentReportBlueprint,
        value: value,
        options: { view: :admin }
      )
    end
  end
end
