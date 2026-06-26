RSpec.describe FilePackages::DownloadUrlBuilder do
  subject(:download_url) { described_class.new(download_token: download_token).call }

  let(:download_token) { 'download-token-123' }
  let(:public_api_url) { 'https://files.example.test' }
  let(:production_env) { false }

  around do |example|
    original_public_api_url = Rails.configuration.x.public_api_url
    Rails.configuration.x.public_api_url = public_api_url
    example.run
  ensure
    Rails.configuration.x.public_api_url = original_public_api_url
  end

  before do
    allow(Rails.env).to receive(:production?).and_return(production_env)
  end

  context 'when Rails is running in production' do
    let(:production_env) { true }

    it 'includes the API path after the public API URL' do
      expect(download_url).to eq(
        'https://files.example.test/api/file_packages/download-token-123/download'
      )
    end
  end

  context 'when Rails is not running in production' do
    it 'does not include the API path' do
      expect(download_url).to eq(
        'https://files.example.test/file_packages/download-token-123/download'
      )
    end
  end

  context 'when the public API URL has a trailing slash' do
    let(:public_api_url) { 'https://files.example.test/' }

    it 'does not create a double slash before file_packages' do
      expect(download_url).to eq(
        'https://files.example.test/file_packages/download-token-123/download'
      )
    end
  end
end
