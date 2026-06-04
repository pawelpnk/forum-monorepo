RSpec.describe Media::PublicUrlOptionsBuilder do
  subject(:result) { described_class.new(public_api_url: public_api_url).call }

  context 'when public API URL includes a custom port' do
    let(:public_api_url) { 'http://henryk164.mikrus.xyz:20164' }

    it 'includes the custom port in Rails URL options' do
      expect(result).to eq(
        protocol: 'http://',
        host: 'henryk164.mikrus.xyz',
        port: 20_164
      )
    end
  end

  context 'when public API URL uses the default HTTP port' do
    let(:public_api_url) { 'http://henryk164.mikrus.xyz' }

    it 'does not include an unnecessary port' do
      expect(result).to eq(
        protocol: 'http://',
        host: 'henryk164.mikrus.xyz'
      )
    end
  end

  context 'when public API URL uses the default HTTPS port' do
    let(:public_api_url) { 'https://forum.example.com' }

    it 'does not include an unnecessary port' do
      expect(result).to eq(
        protocol: 'https://',
        host: 'forum.example.com'
      )
    end
  end
end
