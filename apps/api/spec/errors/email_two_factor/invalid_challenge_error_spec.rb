RSpec.describe EmailTwoFactor::InvalidChallengeError do
  describe '#initialize' do
    subject(:error) { described_class.new }

    it 'is an unauthorized error' do
      expect(error).to be_a(UnauthorizedError)
    end

    it 'uses the invalid challenge message' do
      expect(error.message).to eq('Invalid or expired verification challenge')
    end

    it 'uses the invalid challenge code' do
      expect(error.code).to eq('two_factor_challenge_invalid')
    end
  end
end
