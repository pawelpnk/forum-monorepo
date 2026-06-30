RSpec.describe EmailTwoFactor::ChallengeTokenValidator do
  describe '#call' do
    subject(:result) { described_class.new(challenge_token: challenge_token).call }

    let(:challenge_token) { 'challenge-token' }

    it 'does not raise when challenge token is present' do
      expect { result }.not_to raise_error
    end

    context 'when challenge token is nil' do
      let(:challenge_token) { nil }

      it 'raises an invalid challenge unauthorized error' do
        expect { result }.to raise_error(UnauthorizedError, 'Invalid or expired verification challenge') do |error|
          expect(error.code).to eq('two_factor_challenge_invalid')
        end
      end
    end

    context 'when challenge token is blank' do
      let(:challenge_token) { ' ' }

      it 'raises an invalid challenge unauthorized error' do
        expect { result }.to raise_error(UnauthorizedError, 'Invalid or expired verification challenge') do |error|
          expect(error.code).to eq('two_factor_challenge_invalid')
        end
      end
    end
  end
end
