RSpec.describe EmailTwoFactor::ResendChallengeService do
  include ActiveSupport::Testing::TimeHelpers

  describe '#call' do
    subject(:call_service) { described_class.new(challenge_token: challenge_token).call }

    let(:challenge_token) { 'pending-challenge-token' }
    let(:user) { create(:user, email_two_factor_enabled: true) }
    let(:challenge) { create(:email_two_factor_challenge, user: user, attempts_count: 3) }
    let(:challenge_finder) { instance_double(EmailTwoFactor::ChallengeFinderService, call: challenge) }
    let(:delivery_service) { instance_double(MailDelivery::DeliverEmailService, call: true) }
    let(:current_time) { Time.zone.local(2026, 6, 27, 12, 0, 0) }
    let(:expected_subject) { 'Email 2FA Login Code' }
    let(:expected_kind) { 'email_two_factor_login' }

    around do |example|
      travel_to(current_time) { example.run }
    end

    before do
      challenge.update_column(:updated_at, 31.seconds.ago)
      allow(EmailTwoFactor::ChallengeFinderService).to receive(:new).and_return(challenge_finder)
      allow(SecureRandom).to receive(:random_number).with(1_000_000).and_return(123_456)
      allow(MailDelivery::DeliverEmailService).to receive(:new).and_return(delivery_service)
    end

    it 'finds challenge with the challenge finder' do
      call_service

      expect(EmailTwoFactor::ChallengeFinderService).to have_received(:new).with(challenge_token: challenge_token)
      expect(challenge_finder).to have_received(:call)
    end

    context 'when challenge is not usable' do
      before do
        challenge.update!(completed_at: Time.current)
      end

      it 'raises an invalid challenge unauthorized error' do
        expect { call_service }.to raise_error(UnauthorizedError, 'Invalid or expired verification challenge') { |error|
          expect(error.code).to eq('two_factor_challenge_invalid')
        }
      end
    end

    context 'when resend cooldown is active' do
      before do
        challenge.update_column(:updated_at, 1.second.ago)
      end

      it 'raises a validation error with details' do
        expect { call_service }.to raise_error(ValidationError, 'Please wait before requesting another code') { |error|
          expect(error.details).to eq(challenge: [ 'is still in resend cooldown' ])
        }
      end
    end

    it 'updates challenge code digest, attempts count, and expiration' do
      previous_digest = challenge.code_digest

      call_service

      expect(challenge.reload.code_digest).not_to eq(previous_digest)
      expect(BCrypt::Password.new(challenge.code_digest)).to eq('123456')
      expect(challenge).to have_attributes(attempts_count: 0, expires_at: EmailTwoFactorChallenge::CHALLENGE_TTL.from_now)
    end

    it 'sends an email through the mail delivery service' do
      call_service

      expect(MailDelivery::DeliverEmailService).to have_received(:new).with(expected_email_attributes)
      expect(delivery_service).to have_received(:call)
    end

    context 'when user has not enabled email two factor' do
      let(:user) { create(:user, email_two_factor_enabled: false) }
      let(:expected_subject) { 'Email 2FA Verification Code' }
      let(:expected_kind) { 'email_two_factor_enable' }

      it 'uses the enable challenge email subject and kind' do
        call_service

        expect(MailDelivery::DeliverEmailService).to have_received(:new).with(expected_email_attributes)
      end
    end

    it 'returns response payload with challenge token and expires at' do
      expect(call_service).to eq(
        challenge_token: challenge_token,
        expires_at: challenge.expires_at
      )
    end
  end

  def expected_email_attributes
    {
      recipient_email: user.email,
      subject: expected_subject,
      body_text: expected_email_body,
      kind: expected_kind,
      metadata: expected_email_metadata
    }
  end

  def expected_email_body
    [
      'Code: 123456',
      "Expires at: #{challenge.expires_at.iso8601}"
    ].join("\n")
  end

  def expected_email_metadata
    {
      challenge_id: challenge.id,
      email_two_factor_challenge_id: challenge.id,
      expires_at: challenge.expires_at.iso8601
    }
  end
end
