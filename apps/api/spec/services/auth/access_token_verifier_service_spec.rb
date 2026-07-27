RSpec.describe Auth::AccessTokenVerifierService do
  describe '#call' do
    subject(:result) { described_class.new(access_token).call }

    let(:user) { create(:user) }
    let(:access_token) { Auth::AccessTokenCreatorService.new(user: user).call }

    it 'returns the user id for a valid token' do
      expect(result).to eq(user.id)
    end

    context 'with an invalid token' do
      let(:access_token) { 'invalid-token' }

      it 'returns nil' do
        expect(result).to be_nil
      end
    end

    context 'with an expired token' do
      let(:access_token) do
        JWT.encode(
          { sub: user.id, exp: 1.hour.ago.to_i },
          Rails.configuration.secret_key_base,
          'HS256'
        )
      end

      it 'returns nil' do
        expect(result).to be_nil
      end
    end
  end
end
