RSpec.describe Auth::DestroySessionService do
  describe '#call' do
    subject(:call_service) { described_class.new(refresh_token: refresh_token).call }

    let(:refresh_token) { 'refresh-token' }
    let(:user_session) { create(:user_session) }
    let(:session_finder_service) { instance_double(Auth::SessionManagerFinderService, call: user_session) }
    let(:session_revoker_service) { instance_double(Auth::SessionManagerRevokerService, call: true) }

    before do
      allow(Auth::SessionManagerFinderService).to receive(:new).and_return(session_finder_service)
      allow(Auth::SessionManagerRevokerService).to receive(:new).and_return(session_revoker_service)
    end

    context 'when the refresh token is blank' do
      let(:refresh_token) { '' }

      it 'returns false' do
        expect(call_service).to be(false)
      end
    end

    context 'when the session cannot be found' do
      let(:session_finder_service) { instance_double(Auth::SessionManagerFinderService, call: nil) }

      it 'returns false' do
        expect(call_service).to be(false)
      end
    end

    context 'when the session exists' do
      it 'revokes the session and returns true' do
        expect(call_service).to be(true)
        expect(Auth::SessionManagerFinderService).to have_received(:new).with('refresh-token')
        expect(Auth::SessionManagerRevokerService).to have_received(:new).with(user_session)
        expect(session_revoker_service).to have_received(:call)
      end
    end
  end
end
