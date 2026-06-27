module EmailTwoFactor
  module DemoEmails
    class IndexService
      def initialize(challenge_token:, limit:)
        @challenge_token = challenge_token
        @limit = limit
      end

      def call
        challenge = EmailTwoFactor::UsableChallengeFinderService.new(challenge_token: challenge_token).call
        EmailTwoFactor::DemoEmailsQuery.new(challenge: challenge, limit: limit).call
      end

      private

      attr_reader :challenge_token, :limit
    end
  end
end
