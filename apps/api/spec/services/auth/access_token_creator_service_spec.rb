require 'rails_helper'

RSpec.describe Auth::AccessTokenCreatorService do
  describe '#call' do
    subject(:token) { described_class.new(user: user).call }

    let(:user) { create(:user) }


    it 'returns a JWT access token' do
      expect(token).to be_present
      expect(token).to be_a(String)
    end

    it 'can be decoded by the verifier service' do
      expect(Auth::AccessTokenVerifierService.new(token).call).to eq(user.id)
    end

    it 'contains the expected payload fields' do
      payload, = JWT.decode(token, Rails.configuration.secret_key_base, true, { algorithm: 'HS256' })

      expect(payload['sub']).to eq(user.id)
      expect(payload['exp']).to be_present
      expect(payload['iat']).to be_present
      expect(payload['jti']).to be_present
    end
  end
end
