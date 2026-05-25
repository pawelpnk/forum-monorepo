RSpec.describe Media::PublicUrlBuilder do
  subject(:result) { described_class.new(path: path).call }

  let(:path) { '/rails/active_storage/blobs/redirect/blob-id/image.jpg' }

  around do |example|
    original_public_api_url = Rails.application.config.x.public_api_url
    Rails.application.config.x.public_api_url = 'http://public.example.test'
    example.run
  ensure
    Rails.application.config.x.public_api_url = original_public_api_url
  end

  it 'builds URLs with the configured public API origin' do
    expect(result).to eq('http://public.example.test/rails/active_storage/blobs/redirect/blob-id/image.jpg')
  end

  it 'does not expose Docker internal hostnames' do
    expect(result).not_to include('api:3000')
  end

  context 'when public API URL includes a path prefix' do
    around do |example|
      original_public_api_url = Rails.application.config.x.public_api_url
      Rails.application.config.x.public_api_url = 'http://public.example.test/api'
      example.run
    ensure
      Rails.application.config.x.public_api_url = original_public_api_url
    end

    it 'preserves the public API path prefix' do
      expect(result).to eq('http://public.example.test/api/rails/active_storage/blobs/redirect/blob-id/image.jpg')
    end
  end

  context 'when path is already absolute' do
    let(:path) { 'http://cdn.example.test/image.jpg' }

    it 'returns the path unchanged' do
      expect(result).to eq('http://cdn.example.test/image.jpg')
    end
  end
end
