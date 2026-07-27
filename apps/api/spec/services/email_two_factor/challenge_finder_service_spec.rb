RSpec.describe EmailTwoFactor::ChallengeFinderService do
  describe '#call' do
    subject(:result) { described_class.new(challenge_token: challenge_token).call }

    let(:challenge_token) { 'challenge-token' }
    let(:challenge) do
      create(
        :email_two_factor_challenge,
        challenge_token_digest: EmailTwoFactorChallenge.digest_token(challenge_token)
      )
    end

    context 'with a valid challenge token' do
      before do
        challenge
      end

      it 'returns the challenge' do
        expect(result).to eq(challenge)
      end
    end

    context 'with a blank challenge token' do
      let(:challenge_token) { ' ' }

      it 'raises an invalid challenge unauthorized error' do
        expect { result }.to raise_error(UnauthorizedError, 'Invalid or expired verification challenge') do |error|
          expect(error.code).to eq('two_factor_challenge_invalid')
        end
      end
    end

    context 'with an invalid challenge token' do
      let(:challenge_token) { 'missing-token' }

      it 'raises an invalid challenge unauthorized error' do
        expect { result }.to raise_error(UnauthorizedError, 'Invalid or expired verification challenge') do |error|
          expect(error.code).to eq('two_factor_challenge_invalid')
        end
      end
    end
  end
end
