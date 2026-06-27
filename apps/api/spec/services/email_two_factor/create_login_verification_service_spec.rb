RSpec.describe EmailTwoFactor::CreateLoginVerificationService do
  describe '#call' do
    subject(:call_service) do
      described_class.new(
        challenge_token: challenge_token,
        code: code
      ).call
    end

    let(:challenge_token) { 'login-challenge-token' }
    let(:code) { '123456' }
    let(:user) { create(:user) }
    let(:verify_login_challenge_service) { instance_double(EmailTwoFactor::VerifyLoginChallengeService, call: user) }
    let(:login_guard_service) { instance_double(UserRestrictions::LoginGuardService, call: true) }
    let(:touch_last_seen_service) { instance_double(UserActivity::TouchLastSeenService, call: true) }

    before do
      allow(EmailTwoFactor::VerifyLoginChallengeService).to receive(:new).and_return(verify_login_challenge_service)
      allow(UserRestrictions::LoginGuardService).to receive(:new).and_return(login_guard_service)
      allow(UserActivity::TouchLastSeenService).to receive(:new).and_return(touch_last_seen_service)
    end

    it 'calls the login challenge verification service with challenge token and code' do
      call_service

      expect(EmailTwoFactor::VerifyLoginChallengeService).to have_received(:new).with(
        challenge_token: challenge_token,
        code: code
      )
      expect(verify_login_challenge_service).to have_received(:call)
    end

    it 'calls the login guard with the verified user' do
      call_service

      expect(UserRestrictions::LoginGuardService).to have_received(:new).with(user: user)
      expect(login_guard_service).to have_received(:call)
    end

    it 'touches last seen for the verified user' do
      call_service

      expect(UserActivity::TouchLastSeenService).to have_received(:new).with(user: user)
      expect(touch_last_seen_service).to have_received(:call)
    end

    it 'returns the verified user' do
      expect(call_service).to eq(user)
    end

    context 'when challenge verification fails' do
      before do
        allow(verify_login_challenge_service).to receive(:call)
          .and_raise(UnauthorizedError.new('Invalid verification challenge'))
      end

      it 'propagates the error' do
        expect { call_service }.to raise_error(UnauthorizedError, 'Invalid verification challenge')
      end

      it 'does not call login guard or touch last seen' do
        expect { call_service }.to raise_error(UnauthorizedError)

        expect(UserRestrictions::LoginGuardService).not_to have_received(:new)
        expect(UserActivity::TouchLastSeenService).not_to have_received(:new)
      end
    end

    context 'when login guard fails' do
      before do
        allow(login_guard_service).to receive(:call).and_raise(ForbiddenError.new('Your account is restricted'))
      end

      it 'propagates the error' do
        expect { call_service }.to raise_error(ForbiddenError, 'Your account is restricted')
      end

      it 'does not touch last seen' do
        expect { call_service }.to raise_error(ForbiddenError)

        expect(UserActivity::TouchLastSeenService).not_to have_received(:new)
      end
    end
  end
end
