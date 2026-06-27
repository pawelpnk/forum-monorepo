module EmailTwoFactor
  module DemoEmails
    class ShowService
      def initialize(challenge_token:, id:)
        @challenge_token = challenge_token
        @id = id
      end

      def call
        challenge = EmailTwoFactor::UsableChallengeFinderService.new(challenge_token: challenge_token).call
        EmailTwoFactor::DemoEmailQuery.new(challenge: challenge, id: id).call
      end

      private

      attr_reader :challenge_token, :id
    end
  end
end
