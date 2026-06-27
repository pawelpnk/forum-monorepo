RSpec.describe EmailTwoFactor::DemoEmails::IndexService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        challenge_token: challenge_token,
        limit: limit
      ).call
    end

    let(:challenge_token) { 'pending-challenge-token' }
    let(:limit) { 3 }
    let(:challenge) { instance_double(EmailTwoFactorChallenge) }
    let(:demo_emails) { [ instance_double(DemoEmail) ] }
    let(:usable_challenge_finder) { instance_double(EmailTwoFactor::UsableChallengeFinderService, call: challenge) }
    let(:demo_emails_query) { instance_double(EmailTwoFactor::DemoEmailsQuery, call: demo_emails) }

    before do
      allow(EmailTwoFactor::UsableChallengeFinderService).to receive(:new).and_return(usable_challenge_finder)
      allow(EmailTwoFactor::DemoEmailsQuery).to receive(:new).and_return(demo_emails_query)
    end

    it 'resolves challenge with the usable challenge finder service' do
      call_service

      expect(EmailTwoFactor::UsableChallengeFinderService).to have_received(:new).with(
        challenge_token: challenge_token
      )
      expect(usable_challenge_finder).to have_received(:call)
    end

    it 'calls the demo emails query with challenge and limit' do
      call_service

      expect(EmailTwoFactor::DemoEmailsQuery).to have_received(:new).with(
        challenge: challenge,
        limit: limit
      )
      expect(demo_emails_query).to have_received(:call)
    end

    it 'returns query result' do
      expect(call_service).to eq(demo_emails)
    end
  end
end
