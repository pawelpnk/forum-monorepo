module DemoEmails
  class ReadResponseService
    def initialize(user:, id:)
      @user = user
      @id = id
    end

    def call
      mark_read
      response_payload
    end

    private

    attr_reader :user, :id, :read_email

    def mark_read
      @read_email = DemoEmails::MarkReadService.new(user: user, id: id).call
    end

    def response_payload
      { demo_email: DemoEmailBlueprint.render_as_hash(read_email) }
    end
  end
end
