RSpec.describe EmailTwoFactor::CreateChallengeValidator do
  describe '#call' do
    subject(:result) do
      described_class.new(
        user: user,
        kind: kind
      ).call
    end

    let(:user) { create(:user, email_two_factor_enabled: false) }
    let(:kind) { EmailTwoFactor::CreateChallengeService::ENABLE_KIND }

    context 'with enable kind when email 2FA is disabled' do
      it 'does not raise' do
        expect { result }.not_to raise_error
      end
    end

    context 'with enable kind when email 2FA is already enabled' do
      let(:user) { create(:user, email_two_factor_enabled: true) }

      it 'raises a validation error with details' do
        expect { result }.to raise_error(ValidationError, 'Email 2FA is already enabled') do |error|
          expect(error.details).to eq(email_two_factor_enabled: [ 'is already enabled' ])
        end
      end
    end

    context 'with login kind when email 2FA is enabled' do
      let(:user) { create(:user, email_two_factor_enabled: true) }
      let(:kind) { EmailTwoFactor::CreateChallengeService::LOGIN_KIND }

      it 'does not raise' do
        expect { result }.not_to raise_error
      end
    end

    context 'with login kind when email 2FA is disabled' do
      let(:kind) { EmailTwoFactor::CreateChallengeService::LOGIN_KIND }

      it 'raises an invalid challenge error' do
        expect { result }.to raise_error(EmailTwoFactor::InvalidChallengeError)
      end
    end

    context 'with unsupported kind' do
      let(:kind) { 'unsupported_kind' }

      it 'raises a validation error with kind details' do
        expect { result }.to raise_error(ValidationError, 'Email 2FA challenge is invalid') do |error|
          expect(error.details).to eq(kind: [ 'is not supported' ])
        end
      end
    end
  end
end
