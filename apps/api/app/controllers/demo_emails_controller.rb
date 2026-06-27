class DemoEmailsController < ApplicationController
  before_action :authenticate_user!

  def index
    render_payload(
      DemoEmails::IndexResponseBuilder.new(
        user: current_user,
        recipient_email: params[:recipient_email],
        kind: params[:kind],
        limit: params[:limit]
      ).call
    )
  end

  def show
    render_payload(DemoEmails::ShowResponseBuilder.new(user: current_user, id: params[:id]).call)
  end

  def read
    render_payload(DemoEmails::ReadResponseService.new(user: current_user, id: params[:id]).call)
  end
end
