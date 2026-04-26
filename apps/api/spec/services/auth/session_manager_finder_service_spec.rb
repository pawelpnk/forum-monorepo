require 'rails_helper'

RSpec.describe Auth::SessionManagerFinderService do
  describe '#call' do
    subject(:call_service) { described_class.new(token).call }

    let(:user) { create(:user) }
    let(:session_data) { Auth::SessionManagerCreatorService.new(user: user).call }
    let(:user_session) { session_data[:user_session] }
    let(:refresh_token) { session_data[:refresh_token] }

    context 'with a valid refresh token' do
      let(:token) { refresh_token }

      it 'finds the active user session' do
        expect(call_service).to eq(user_session)
      end

      it 'updates last_used_at' do
        user_session.update_column(:last_used_at, 2.minutes.ago)
        call_service

        expect(user_session.reload.last_used_at).to be > 1.minute.ago
      end
    end

    context 'with an invalid refresh token' do
      let(:token) { 'invalid-token' }

      it 'returns nil' do
        expect(call_service).to be_nil
      end
    end

    context 'with a revoked session' do
      let(:token) { refresh_token }

      before do
        user_session.update!(revoked_at: Time.current)
      end

      it 'returns nil' do
        expect(call_service).to be_nil
      end
    end

    context 'with an expired session' do
      let(:token) { refresh_token }

      before do
        user_session.update!(expires_at: 1.second.ago)
      end

      it 'returns nil' do
        expect(call_service).to be_nil
      end
    end
  end
end
