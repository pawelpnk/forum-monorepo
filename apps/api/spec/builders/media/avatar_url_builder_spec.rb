require 'mini_magick'

RSpec.describe Media::AvatarUrlBuilder do
  subject(:result) { described_class.new(user: user).call }

  let(:user) { create(:user) }
  let(:file) { uploaded_image(filename: 'avatar.jpg', content_type: 'image/jpeg') }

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
  end

  def uploaded_image(filename:, content_type:)
    tempfile = Tempfile.new([ File.basename(filename, '.*'), File.extname(filename) ])
    create_image(tempfile.path, width: 40, height: 40)

    Rack::Test::UploadedFile.new(tempfile.path, content_type, original_filename: filename)
  end

  def create_image(path, width:, height:)
    MiniMagick::Tool.new('magick') do |magick|
      magick.size "#{width}x#{height}"
      magick.xc 'white'
      magick << path
    end
  end
end
