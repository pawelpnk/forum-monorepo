module DemoEmails
  class MarkReadService
    def initialize(user:, id:)
      @user = user
      @id = id
    end

    def call
      find_email
      mark_read

      demo_email
    end

    private

    attr_reader :user, :id, :demo_email

    def find_email
      @demo_email = DemoEmails::FindQuery.new(user: user, id: id).call
    end

    def mark_read
      demo_email.update!(read_at: Time.current) if demo_email.read_at.nil?
    end
  end
end
