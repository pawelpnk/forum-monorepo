RSpec.describe Auth::CreateTokenRefreshService do
  describe '#call' do
    subject(:call_service) { described_class.new(refresh_token: refresh_token).call }

    let(:refresh_token) { 'refresh-token' }
    let(:user) { create(:user) }
    let(:current_session) { create(:user_session, user: user) }
    let(:rotated_refresh_token) { 'rotated-refresh-token' }
    let(:rotated_session_data) { { refresh_token: rotated_refresh_token } }
    let(:access_token) { 'access-token' }
    let(:expires_at) { 15.minutes.from_now }
    let(:session_finder_service) { instance_double(Auth::SessionManagerFinderService, call: current_session) }
    let(:login_guard_service) { instance_double(UserRestrictions::LoginGuardService, call: true) }
    let(:session_rotater_service) { instance_double(Auth::SessionManagerRotaterService, call: rotated_session_data) }
    let(:access_token_creator) do
      instance_double(
        Auth::AccessTokenCreatorService,
        call: access_token,
        expires_at: expires_at
      )
    end

    before do
      allow(Auth::SessionManagerFinderService).to receive(:new).and_return(session_finder_service)
      allow(UserRestrictions::LoginGuardService).to receive(:new).and_return(login_guard_service)
      allow(Auth::SessionManagerRotaterService).to receive(:new).and_return(session_rotater_service)
      allow(Auth::AccessTokenCreatorService).to receive(:new).and_return(access_token_creator)
    end

    context 'when refresh token is blank' do
      let(:refresh_token) { '' }

      it 'returns failure' do
        expect(call_service).to eq(success: false)
      end
    end

    context 'when the session cannot be found' do
      let(:session_finder_service) { instance_double(Auth::SessionManagerFinderService, call: nil) }

      it 'returns failure' do
        expect(call_service).to eq(success: false)
      end
    end

    it 'calls the login guard with the current session user' do
      call_service

      expect(UserRestrictions::LoginGuardService).to have_received(:new).with(user: user)
      expect(login_guard_service).to have_received(:call)
    end

    it 'rotates the current session' do
      call_service

      expect(Auth::SessionManagerRotaterService).to have_received(:new).with(current_session)
      expect(session_rotater_service).to have_received(:call)
    end

    it 'creates an access token for the current session user' do
      call_service

      expect(Auth::AccessTokenCreatorService).to have_received(:new).with(user: user)
      expect(access_token_creator).to have_received(:call)
    end

    it 'returns a success response' do
      expect(call_service).to eq(expected_success_response)
    end

    context 'when the login guard raises an error' do
      let(:login_guard_error) { ForbiddenError.new('Your account is banned') }

      before do
        allow(login_guard_service).to receive(:call).and_raise(login_guard_error)
      end

      it 'propagates the error' do
        expect { call_service }.to raise_error(login_guard_error)
      end
    end

    context 'when session rotation raises an error' do
      let(:rotation_error) { ActiveRecord::RecordInvalid.new(current_session) }

      before do
        allow(session_rotater_service).to receive(:call).and_raise(rotation_error)
      end

      it 'propagates the error' do
        expect { call_service }.to raise_error(rotation_error)
      end
    end

    context 'when access token creation raises an error' do
      let(:access_token_error) { JWT::EncodeError.new('token error') }

      before do
        allow(access_token_creator).to receive(:call).and_raise(access_token_error)
      end

      it 'propagates the error' do
        expect { call_service }.to raise_error(access_token_error)
      end
    end
  end

  def expected_success_response
    {
      success: true,
      refresh_token: rotated_refresh_token,
      access_token: access_token,
      expires_at: expires_at,
      user: user
    }
  end
end
