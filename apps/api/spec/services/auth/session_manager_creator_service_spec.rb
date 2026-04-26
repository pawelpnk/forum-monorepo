require 'rails_helper'

RSpec.describe Auth::SessionManagerCreatorService do
  describe '#call' do
    subject(:result) { described_class.new(user: user).call }

    let(:user) { create(:user) }


    it 'creates a user session' do
      expect { result }.to change(UserSession, :count).by(1)
    end

    it 'returns a refresh token and user session' do
      expect(result[:refresh_token]).to be_present
      expect(result[:user_session]).to be_a(UserSession)
    end

    it 'stores the refresh token digest instead of the raw token' do
      result

      expect(result[:user_session].refresh_token_digest).to eq(Digest::SHA256.hexdigest(result[:refresh_token]))
      expect(result[:user_session].refresh_token_digest).not_to eq(result[:refresh_token])
    end

    it 'sets the expected active session fields' do
      result

      expect(result[:user_session].user).to eq(user)
      expect(result[:user_session].expires_at).to be_within(5.seconds).of(30.days.from_now)
      expect(result[:user_session].revoked_at).to be_nil
      expect(result[:user_session].last_used_at).to be_present
    end
  end
end
