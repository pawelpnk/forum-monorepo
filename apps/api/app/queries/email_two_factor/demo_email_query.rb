module EmailTwoFactor
  class DemoEmailQuery
    def initialize(challenge_token:, id:)
      @challenge_token = challenge_token
      @id = id
    end

    def call
      EmailTwoFactor::DemoEmailsQuery.new(challenge_token: challenge_token).call.find(id)
    end

    private

    attr_reader :challenge_token, :id
  end
end
