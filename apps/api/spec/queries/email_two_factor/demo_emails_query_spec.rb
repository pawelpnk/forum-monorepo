RSpec.describe EmailTwoFactor::DemoEmailsQuery do
  describe '#call' do
    subject(:result) { described_class.new(challenge_token: challenge_token, limit: limit).call.to_a }

    let(:challenge_token) { 'pending-challenge-token' }
    let(:limit) { described_class::DEFAULT_LIMIT }
    let(:user) { create(:user) }
    let(:challenge) do
      create(
        :email_two_factor_challenge,
        user: user,
        challenge_token_digest: EmailTwoFactorChallenge.digest_token(challenge_token)
      )
    end

    context 'when challenge is usable' do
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

    context 'when challenge is completed' do
      before { challenge.update!(completed_at: Time.current) }

      it { expect { result }.to raise_error(UnauthorizedError) }
    end

    context 'when challenge is expired' do
      before { challenge.update!(expires_at: 1.minute.ago) }

      it { expect { result }.to raise_error(UnauthorizedError) }
    end

    context 'when challenge token is invalid' do
      let(:challenge_token) { 'missing-token' }

      it { expect { result }.to raise_error(UnauthorizedError) }
    end
  end
end
