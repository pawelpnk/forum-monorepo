RSpec.describe FilePackageBlueprint do
  describe '.render_as_hash' do
    subject(:result) { described_class.render_as_hash(file_package).deep_symbolize_keys }

    let(:file_package) { create(:file_package, download_token: 'download-token-123') }

    around do |example|
      original_public_api_url = Rails.configuration.x.public_api_url
      Rails.configuration.x.public_api_url = public_api_url
      example.run
    ensure
      Rails.configuration.x.public_api_url = original_public_api_url
    end

    context 'when public API URL has no trailing slash' do
      let(:public_api_url) { 'https://files.example.test/api' }

      it 'returns an absolute download URL' do
        expect(result[:download_url]).to eq(
          'https://files.example.test/api/file_packages/download-token-123/download'
        )
      end
    end

    context 'when public API URL has a trailing slash' do
      let(:public_api_url) { 'https://files.example.test/api/' }

      it 'does not create a double slash before file_packages' do
        expect(result[:download_url]).to eq(
          'https://files.example.test/api/file_packages/download-token-123/download'
        )
      end
    end
  end
end
