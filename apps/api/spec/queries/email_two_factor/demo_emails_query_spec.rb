RSpec.describe EmailTwoFactor::DemoEmailsQuery do
  describe '#call' do
    subject(:result) { described_class.new(challenge: challenge, limit: limit).call.to_a }

    let(:limit) { described_class::DEFAULT_LIMIT }
    let(:user) { create(:user) }
    let(:challenge) { create(:email_two_factor_challenge, user: user) }

    context 'with emails for multiple challenge mailboxes' do
      let(:older_email) do
        create(
          :demo_email,
          recipient_email: user.email,
          kind: 'email_two_factor_login',
          metadata: { email_two_factor_challenge_id: challenge.id },
          created_at: 2.minutes.ago
        )
      end
      let(:newer_email) do
        create(
          :demo_email,
          recipient_email: user.email,
          kind: 'email_two_factor_login',
          metadata: { email_two_factor_challenge_id: challenge.id },
          created_at: 1.minute.ago
        )
      end
      let(:older_user_email) { create(:demo_email, recipient_email: user.email, kind: 'email_two_factor_login') }
      let(:other_recipient_email) do
        create(
          :demo_email,
          recipient_email: create(:user).email,
          kind: 'email_two_factor_login',
          metadata: { email_two_factor_challenge_id: challenge.id }
        )
      end

      before do
        older_email
        newer_email
        older_user_email
        other_recipient_email
      end

      it { expect(result).to eq([ newer_email, older_email ]) }

      it { expect(result).not_to include(older_user_email) }

      it { expect(result).not_to include(other_recipient_email) }
    end

    it 'does not call the challenge finder' do
      allow(EmailTwoFactor::ChallengeFinderService).to receive(:new).and_call_original

      result

      expect(EmailTwoFactor::ChallengeFinderService).not_to have_received(:new)
    end

    context 'with limit' do
      let(:limit) { 1 }
      let(:older_email) do
        create(
          :demo_email,
          recipient_email: user.email,
          metadata: { email_two_factor_challenge_id: challenge.id },
          created_at: 2.minutes.ago
        )
      end
      let(:newer_email) do
        create(
          :demo_email,
          recipient_email: user.email,
          metadata: { email_two_factor_challenge_id: challenge.id },
          created_at: 1.minute.ago
        )
      end

      before do
        older_email
        newer_email
      end

      it { expect(result).to eq([ newer_email ]) }

      it { expect(result).not_to include(older_email) }
    end

    context 'with non-positive limit' do
      let(:limit) { 0 }
      let(:emails) do
        create_list(
          :demo_email,
          2,
          recipient_email: user.email,
          metadata: { email_two_factor_challenge_id: challenge.id }
        )
      end

      before { emails }

      it { expect(result.size).to eq(2) }
    end

    context 'with limit above max' do
      let(:limit) { described_class::MAX_LIMIT + 1 }
      let(:emails) do
        create_list(
          :demo_email,
          described_class::MAX_LIMIT + 1,
          recipient_email: user.email,
          metadata: { email_two_factor_challenge_id: challenge.id }
        )
      end

      before { emails }

      it { expect(result.size).to eq(described_class::MAX_LIMIT) }
    end
  end
end
