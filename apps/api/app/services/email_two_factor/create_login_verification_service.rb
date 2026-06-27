module EmailTwoFactor
  class CreateLoginVerificationService
    def initialize(challenge_token:, code:)
      @challenge_token = challenge_token
      @code = code
    end

    def call
      verify_login_challenge
      enforce_login_allowed
      touch_last_seen

      user
    end

    private

    attr_reader :challenge_token, :code, :user

    def verify_login_challenge
      @user = EmailTwoFactor::VerifyLoginChallengeService.new(
        challenge_token: challenge_token,
        code: code
      ).call
    end

    def enforce_login_allowed
      UserRestrictions::LoginGuardService.new(user: user).call
    end

    def touch_last_seen
      UserActivity::TouchLastSeenService.new(user: user).call
    end
  end
end
