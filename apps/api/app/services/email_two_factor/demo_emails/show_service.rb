module EmailTwoFactor
  module DemoEmails
    class ShowService
      def initialize(challenge_token:, id:)
        @challenge_token = challenge_token
        @id = id
      end

      def call
        find_challenge
        find_demo_email
      end

      private

      attr_reader :challenge_token, :id, :challenge

      def find_challenge
        @challenge = EmailTwoFactor::UsableChallengeFinderService.new(
          challenge_token: challenge_token
        ).call
      end

      def find_demo_email
        EmailTwoFactor::DemoEmailQuery.new(
          challenge: challenge,
          id: id
        ).call
      end
    end
  end
end
