RSpec.describe Media::AvatarUrlBuilder do
  subject(:result) { described_class.new(user: user).call }

  let(:user) { create(:user) }
  let(:file) { fixture_file_upload(Rails.root.join('spec/fixtures/files/avatar.jpg'), 'image/jpeg') }

  around do |example|
    original_public_api_url = Rails.application.config.x.public_api_url
    Rails.application.config.x.public_api_url = 'http://public.example.test'
    example.run
  ensure
    Rails.application.config.x.public_api_url = original_public_api_url
  end

  context 'when user has no avatar' do
    it 'returns nil' do
      expect(result).to be_nil
    end
  end

  context 'when user has an avatar' do
    let(:processed_avatar) { Media::ProcessAvatarService.new(user: user, file: file).call }

    it 'uses the configured public API origin' do
      processed_avatar

      expect(result).to start_with('http://public.example.test/rails/active_storage/')
      expect(result).not_to include('api:3000')
    end

    context 'when public API URL includes a custom port' do
      around do |example|
        original_public_api_url = Rails.application.config.x.public_api_url
        Rails.application.config.x.public_api_url = 'http://henryk164.mikrus.xyz:20164'
        example.run
      ensure
        Rails.application.config.x.public_api_url = original_public_api_url
      end

      it 'includes the custom port in avatar_url' do
        processed_avatar

        expect(result).to start_with('http://henryk164.mikrus.xyz:20164/rails/active_storage/')
      end
    end
  end
end
