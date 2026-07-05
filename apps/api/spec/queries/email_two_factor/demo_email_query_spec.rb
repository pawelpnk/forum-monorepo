RSpec.describe EmailTwoFactor::DemoEmailQuery do
  describe '#call' do
    subject(:result) { described_class.new(challenge: challenge, id: id).call }

    let(:user) { create(:user) }
    let(:challenge) { create(:email_two_factor_challenge, user: user) }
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

    it 'does not call the challenge finder' do
      allow(EmailTwoFactor::ChallengeFinderService).to receive(:new).and_call_original

      result

      expect(EmailTwoFactor::ChallengeFinderService).not_to have_received(:new)
    end

    context 'when email belongs to the same user but not the challenge' do
      let(:id) { create(:demo_email, recipient_email: user.email, kind: 'email_two_factor_login').id }

      before { challenge }

      it { expect { result }.to raise_error(ActiveRecord::RecordNotFound) }
    end

    context 'when email belongs to a different challenge' do
      let(:other_challenge) { create(:email_two_factor_challenge, user: user) }
      let(:id) do
        create(
          :demo_email,
          recipient_email: user.email,
          kind: 'email_two_factor_login',
          metadata: { email_two_factor_challenge_id: other_challenge.id }
        ).id
      end

      it { expect { result }.to raise_error(ActiveRecord::RecordNotFound) }
    end

    context 'when email belongs to a different recipient' do
      let(:id) do
        create(
          :demo_email,
          recipient_email: create(:user).email,
          kind: 'email_two_factor_login',
          metadata: { email_two_factor_challenge_id: challenge.id }
        ).id
      end

      it { expect { result }.to raise_error(ActiveRecord::RecordNotFound) }
    end
  end
end
