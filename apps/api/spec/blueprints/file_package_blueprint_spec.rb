RSpec.describe FilePackageBlueprint do
  describe '.render_as_hash' do
    subject(:result) { described_class.render_as_hash(file_package).deep_symbolize_keys }

    let(:file_package) { create(:file_package, download_token: 'download-token-123') }
    let(:public_api_url) { 'https://files.example.test' }
    let(:production_env) { false }
    let(:builder_download_url) { 'https://files.example.test/download' }
    let(:download_url_builder) do
      instance_double(
        FilePackages::DownloadUrlBuilder,
        call: builder_download_url
      )
    end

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

    it 'uses the file package download URL builder' do
      allow(FilePackages::DownloadUrlBuilder).to receive(:new)
        .with(download_token: 'download-token-123')
        .and_return(download_url_builder)

      expect(result[:download_url]).to eq(builder_download_url)
    end

    context 'when Rails is running in production' do
      let(:production_env) { true }

      it 'returns an absolute download URL with the API path' do
        expect(result[:download_url]).to eq(
          'https://files.example.test/api/file_packages/download-token-123/download'
        )
      end
    end

    context 'when Rails is not running in production' do
      it 'returns an absolute download URL without the API path' do
        expect(result[:download_url]).to eq(
          'https://files.example.test/file_packages/download-token-123/download'
        )
      end
    end

    context 'when production public API URL has a trailing slash' do
      let(:public_api_url) { 'https://files.example.test/' }
      let(:production_env) { true }

      it 'does not create a double slash before the API path' do
        expect(result[:download_url]).to eq(
          'https://files.example.test/api/file_packages/download-token-123/download'
        )
      end
    end
  end
end
