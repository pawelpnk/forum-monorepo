RSpec.describe EmailTwoFactorChallenge, type: :model do
  describe 'validations' do
    it 'is valid with default factory attributes' do
      expect(build(:email_two_factor_challenge)).to be_valid
    end

    it 'requires a user' do
      challenge = build(:email_two_factor_challenge, user: nil)

      expect(challenge).not_to be_valid
      expect(challenge.errors[:user]).to be_present
    end

    it 'requires a unique challenge token digest' do
      existing_challenge = create(:email_two_factor_challenge)
      challenge = build(:email_two_factor_challenge, challenge_token_digest: existing_challenge.challenge_token_digest)

      expect(challenge).not_to be_valid
      expect(challenge.errors[:challenge_token_digest]).to be_present
    end
  end

  describe '#usable?' do
    subject(:result) { challenge.usable? }

    let(:challenge) { build(:email_two_factor_challenge, expires_at: expires_at, completed_at: completed_at, attempts_count: attempts_count) }
    let(:expires_at) { 1.minute.from_now }
    let(:completed_at) { nil }
    let(:attempts_count) { 0 }

    context 'when challenge is active' do
      it 'returns true' do
        expect(result).to be(true)
      end
    end

    context 'when challenge is expired' do
      let(:expires_at) { 1.minute.ago }

      it 'returns false' do
        expect(result).to be(false)
      end
    end

    context 'when challenge is completed' do
      let(:completed_at) { Time.current }

      it 'returns false' do
        expect(result).to be(false)
      end
    end

    context 'when attempts are exhausted' do
      let(:attempts_count) { described_class::MAX_ATTEMPTS }

      it 'returns false' do
        expect(result).to be(false)
      end
    end
  end

  describe '#code_matches?' do
    subject(:result) { challenge.code_matches?(code) }

    let(:challenge) { build(:email_two_factor_challenge, code_digest: BCrypt::Password.create('123456')) }

    context 'with matching code' do
      let(:code) { '123456' }

      it 'returns true' do
        expect(result).to be(true)
      end
    end

    context 'with non-matching code' do
      let(:code) { '654321' }

      it 'returns false' do
        expect(result).to be(false)
      end
    end
  end

  describe '#record_failed_attempt!' do
    let(:challenge) { create(:email_two_factor_challenge, attempts_count: 2) }

    it 'increments attempts_count by one' do
      expect { challenge.record_failed_attempt! }.to change(challenge, :attempts_count).from(2).to(3)
    end

    it 'persists the updated attempts_count' do
      challenge.record_failed_attempt!

      expect(challenge.reload.attempts_count).to eq(3)
    end

    it 'leaves the instance with the updated attempts_count' do
      challenge.record_failed_attempt!

      expect(challenge.attempts_count).to eq(3)
    end
  end
end
