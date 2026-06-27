RSpec.describe EmailTwoFactor::DemoEmails::ShowService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        challenge_token: challenge_token,
        id: id
      ).call
    end

    let(:challenge_token) { 'pending-challenge-token' }
    let(:id) { '123' }
    let(:challenge) { instance_double(EmailTwoFactorChallenge) }
    let(:demo_email) { instance_double(DemoEmail) }
    let(:usable_challenge_finder) { instance_double(EmailTwoFactor::UsableChallengeFinderService, call: challenge) }
    let(:demo_email_query) { instance_double(EmailTwoFactor::DemoEmailQuery, call: demo_email) }

    before do
      allow(EmailTwoFactor::UsableChallengeFinderService).to receive(:new).and_return(usable_challenge_finder)
      allow(EmailTwoFactor::DemoEmailQuery).to receive(:new).and_return(demo_email_query)
    end

    it 'resolves challenge with the usable challenge finder service' do
      call_service

      expect(EmailTwoFactor::UsableChallengeFinderService).to have_received(:new).with(
        challenge_token: challenge_token
      )
      expect(usable_challenge_finder).to have_received(:call)
    end

    it 'calls the demo email query with challenge and id' do
      call_service

      expect(EmailTwoFactor::DemoEmailQuery).to have_received(:new).with(
        challenge: challenge,
        id: id
      )
      expect(demo_email_query).to have_received(:call)
    end

    it 'returns query result' do
      expect(call_service).to eq(demo_email)
    end
  end
end
