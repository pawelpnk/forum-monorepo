module TwoFactor
  class DemoEmailsController < ApplicationController
    def index
      demo_emails = EmailTwoFactor::DemoEmailsQuery.new(
        challenge_token: challenge_token,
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
      demo_email = EmailTwoFactor::DemoEmailQuery.new(
        challenge_token: challenge_token,
        id: params[:id]
      ).call

      render_payload(
        {
          demo_email: serialize_as_hash(
            blueprint: DemoEmailBlueprint,
            value: demo_email
          )
        }
      )
    end

    private

    def challenge_token
      params[:challenge_token].presence || bearer_token
    end
  end
end
