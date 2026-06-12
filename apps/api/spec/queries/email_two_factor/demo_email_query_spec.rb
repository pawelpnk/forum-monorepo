RSpec.describe EmailTwoFactor::DemoEmailQuery do
  describe '#call' do
    subject(:result) { described_class.new(challenge_token: challenge_token, id: id).call }

    let(:challenge_token) { 'pending-challenge-token' }
    let(:user) { create(:user) }
    let(:challenge) do
      create(
        :email_two_factor_challenge,
        user: user,
        challenge_token_digest: EmailTwoFactorChallenge.digest_token(challenge_token)
      )
    end
    let(:id) { challenge_email.id }
    let(:challenge_email) do
      create(
        :demo_email,
        recipient_email: user.email,
        kind: 'email_two_factor_login',
        metadata: { email_two_factor_challenge_id: challenge.id }
      )
    end

    context 'when email belongs to the pending challenge' do
      it { expect(result).to eq(challenge_email) }
    end

    context 'when email is not part of the challenge mailbox' do
      let(:id) { create(:demo_email, recipient_email: user.email, kind: 'email_two_factor_login').id }

      before { challenge }

      it { expect { result }.to raise_error(ActiveRecord::RecordNotFound) }
    end

    context 'when challenge is completed' do
      before { challenge.update!(completed_at: Time.current) }

      it { expect { result }.to raise_error(UnauthorizedError) }
    end
  end
end
