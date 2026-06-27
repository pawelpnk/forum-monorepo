module DemoEmails
  class IndexResponseBuilder
    def initialize(user:, recipient_email:, kind:, limit:)
      @user = user
      @recipient_email = recipient_email
      @kind = kind
      @limit = limit
    end

    def call
      fetch_demo_emails
      response_payload
    end

    private

    attr_reader :user, :recipient_email, :kind, :limit, :demo_emails

    def fetch_demo_emails
      @demo_emails = DemoEmails::ListQuery.new(
        user: user,
        recipient_email: recipient_email,
        kind: kind,
        limit: limit
      ).call
    end

    def response_payload
      { demo_emails: DemoEmailBlueprint.render_as_hash(demo_emails) }
    end
  end
end
