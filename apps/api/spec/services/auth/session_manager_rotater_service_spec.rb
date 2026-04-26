require 'rails_helper'

RSpec.describe Auth::SessionManagerRotaterService do
  describe '#call' do
    subject(:result) { described_class.new(old_user_session).call }

    let(:user) { create(:user) }
    let(:session_data) { Auth::SessionManagerCreatorService.new(user: user).call }
    let(:old_user_session) { session_data[:user_session] }
    let(:old_refresh_token) { session_data[:refresh_token] }

    it 'revokes the old session and creates a new one' do
      old_user_session

      expect { result }.to change(UserSession, :count).by(1)

      expect(old_user_session.reload.revoked_at).to be_present
      expect(result[:user_session]).to be_a(UserSession)
    end

    it 'returns a new refresh token' do
      expect(result[:refresh_token]).to be_present
    end

    it 'allows the new token to be found' do
      result

      expect(Auth::SessionManagerFinderService.new(result[:refresh_token]).call).to eq(result[:user_session])
    end

    it 'does not allow the old token to be found after rotation' do
      result

      expect(Auth::SessionManagerFinderService.new(old_refresh_token).call).to be_nil
    end
  end
end
