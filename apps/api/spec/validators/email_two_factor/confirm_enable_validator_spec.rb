RSpec.describe EmailTwoFactor::ConfirmEnableValidator do
  describe '#call' do
    subject(:result) do
      described_class.new(
        user: user,
        challenge: challenge
      ).call
    end

    let(:user) { create(:user, email_two_factor_enabled: false) }
    let(:challenge) { create(:email_two_factor_challenge, user: user) }

    it 'does not raise when challenge belongs to user and email 2FA is disabled' do
      expect { result }.not_to raise_error
    end

    context 'when challenge belongs to another user' do
      let(:challenge) { create(:email_two_factor_challenge) }

      it 'raises an invalid challenge unauthorized error' do
        expect { result }.to raise_error(UnauthorizedError, 'Invalid or expired verification challenge') do |error|
          expect(error.code).to eq('two_factor_challenge_invalid')
        end
      end
    end

    context 'when email 2FA is already enabled' do
      let(:user) { create(:user, email_two_factor_enabled: true) }

      it 'raises a validation error with details' do
        expect { result }.to raise_error(ValidationError, 'Email 2FA is already enabled') do |error|
          expect(error.details).to eq(email_two_factor_enabled: [ 'is already enabled' ])
        end
      end
    end
  end
end
