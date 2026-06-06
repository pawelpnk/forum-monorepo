class DemoEmailsController < ApplicationController
  before_action :authenticate_user!

  def index
    demo_emails = DemoEmails::ListQuery.new(
      user: current_user,
      recipient_email: params[:recipient_email],
      kind: params[:kind],
      limit: params[:limit]
    ).call

    render_payload(
      {
        demo_emails: serialize_as_hash(
          blueprint: DemoEmailBlueprint,
          value: demo_emails
        )
      }
    )
  end

  def show
    render_demo_email(demo_email)
  end

  def read
    read_email = DemoEmails::MarkReadService.new(
      user: current_user,
      id: params[:id]
    ).call

    render_demo_email(read_email)
  end

  private

  def demo_email
    @demo_email ||= DemoEmails::FindQuery.new(user: current_user, id: params[:id]).call
  end

  def render_demo_email(email)
    render_payload(
      {
        demo_email: serialize_as_hash(
          blueprint: DemoEmailBlueprint,
          value: email
        )
      }
    )
  end
end
