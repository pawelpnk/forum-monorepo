module DemoEmails
  class FindQuery
    def initialize(user:, id:)
      @user = user
      @id = id
    end

    def call
      scope.find(id)
    end

    private

    attr_reader :user, :id

    def scope
      return DemoEmail.all if user.admin?

      DemoEmail.where(recipient_email: user.email)
    end
  end
end
