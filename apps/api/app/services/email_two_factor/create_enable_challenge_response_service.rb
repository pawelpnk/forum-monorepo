module EmailTwoFactor
  class CreateEnableChallengeResponseService
    def initialize(user:)
      @user = user
    end

    def call
      {
        challenge_token: challenge_response[:challenge_token],
        expires_at: challenge_response[:challenge].expires_at
      }
    end

    private

    attr_reader :user

    def challenge_response
      @challenge_response ||= EmailTwoFactor::CreateChallengeService.new(
        user: user,
        kind: EmailTwoFactor::CreateChallengeService::ENABLE_KIND
      ).call
    end
  end
end
