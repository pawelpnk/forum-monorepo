RSpec.describe Media::PublicUrlOptionsBuilder do
  subject(:result) { described_class.new(public_api_url: public_api_url).call }

  context 'when public API URL includes a custom port' do
    let(:public_api_url) { 'http://public.example.test:20164' }

    it 'includes the custom port in Rails URL options' do
      expect(result).to eq(
        protocol: 'http://',
        host: 'public.example.test',
        port: 20_164
      )
    end
  end

  context 'when public API URL uses the default HTTP port' do
    let(:public_api_url) { 'http://public.example.test' }

    it 'does not include an unnecessary port' do
      expect(result).to eq(
        protocol: 'http://',
        host: 'public.example.test'
      )
    end
  end

  context 'when public API URL uses the production HTTPS proxy origin' do
    let(:public_api_url) { 'https://henryk164-20164.wykr.es' }

    it 'uses the public HTTPS host without an unnecessary port' do
      expect(result).to eq(
        protocol: 'https://',
        host: 'henryk164-20164.wykr.es'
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
