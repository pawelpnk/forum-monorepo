module EmailTwoFactor
  class DemoEmailQuery
    def initialize(challenge:, id:)
      @challenge = challenge
      @id = id
    end

    def call
      DemoEmail.where(recipient_email: challenge.user.email)
               .where("metadata ->> 'email_two_factor_challenge_id' = ?", challenge.id.to_s)
               .find(id)
    end

    private

    attr_reader :challenge, :id
  end
end
