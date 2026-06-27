module DemoEmails
  class ShowResponseBuilder
    def initialize(user:, id:)
      @user = user
      @id = id
    end

    def call
      fetch_demo_email
      response_payload
    end

    private

    attr_reader :user, :id, :demo_email

    def fetch_demo_email
      @demo_email = DemoEmails::FindQuery.new(user: user, id: id).call
    end

    def response_payload
      { demo_email: DemoEmailBlueprint.render_as_hash(demo_email) }
    end
  end
end
