module EmailTwoFactor
  module DemoEmails
    class IndexService
      def initialize(challenge_token:, limit:)
        @challenge_token = challenge_token
        @limit = limit
      end

      def call
        find_challenge
        find_demo_emails
      end

      private

      attr_reader :challenge_token, :limit, :challenge

      def find_challenge
        @challenge = EmailTwoFactor::UsableChallengeFinderService.new(
          challenge_token: challenge_token
        ).call
      end

      def find_demo_emails
        EmailTwoFactor::DemoEmailsQuery.new(
          challenge: challenge,
          limit: limit
        ).call
      end
    end
  end
end
