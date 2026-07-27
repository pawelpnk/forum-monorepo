RSpec.describe EmailTwoFactor::ResendChallengeValidator do
  describe '#call' do
    subject(:result) { described_class.new(challenge: challenge).call }

    let(:challenge) do
      instance_double(
        EmailTwoFactorChallenge,
        usable?: true,
        resend_available?: true
      )
    end

    it 'does not raise when challenge is usable and resend is available' do
      expect { result }.not_to raise_error
    end

    context 'when challenge is unusable' do
      let(:challenge) do
        instance_double(
          EmailTwoFactorChallenge,
          usable?: false,
          resend_available?: false
        )
      end

      it 'raises an invalid challenge error' do
        expect { result }.to raise_error(EmailTwoFactor::InvalidChallengeError)
      end
    end

    context 'when challenge is in resend cooldown' do
      let(:challenge) do
        instance_double(
          EmailTwoFactorChallenge,
          usable?: true,
          resend_available?: false
        )
      end

      it 'raises a validation error with details' do
        expect { result }.to raise_error(ValidationError, 'Please wait before requesting another code') do |error|
          expect(error.details).to eq(challenge: [ 'is still in resend cooldown' ])
        end
      end
    end
  end
end
