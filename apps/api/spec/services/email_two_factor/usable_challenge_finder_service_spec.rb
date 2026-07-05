RSpec.describe EmailTwoFactor::UsableChallengeFinderService do
  subject(:call_service) { described_class.new(challenge_token: challenge_token).call }

  let(:challenge_token) { 'pending-challenge-token' }
  let(:challenge) { instance_double(EmailTwoFactorChallenge, usable?: true) }
  let(:challenge_finder) { instance_double(EmailTwoFactor::ChallengeFinderService, call: challenge) }

  before do
    allow(EmailTwoFactor::ChallengeFinderService).to receive(:new).and_return(challenge_finder)
  end

  it 'calls the challenge finder with challenge token' do
    call_service

    expect(EmailTwoFactor::ChallengeFinderService).to have_received(:new).with(challenge_token: challenge_token)
    expect(challenge_finder).to have_received(:call)
  end

  it 'returns challenge when challenge is usable' do
    expect(call_service).to eq(challenge)
  end

  context 'when challenge is not usable' do
    let(:challenge) { instance_double(EmailTwoFactorChallenge, usable?: false) }

    it 'raises an invalid challenge unauthorized error' do
      expect { call_service }.to raise_error(UnauthorizedError, 'Invalid or expired verification challenge') { |error|
        expect(error.code).to eq('two_factor_challenge_invalid')
      }
    end
  end
end
