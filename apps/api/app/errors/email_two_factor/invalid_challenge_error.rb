module EmailTwoFactor
  class InvalidChallengeError < UnauthorizedError
    MESSAGE = 'Invalid or expired verification challenge'.freeze
    CODE = 'two_factor_challenge_invalid'.freeze

    def initialize
      super(MESSAGE, code: CODE)
    end
  end
end
