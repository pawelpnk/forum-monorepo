require 'mini_magick'

RSpec.describe Media::ImagePayloadBuilder do
  subject(:result) { builder.call }

  let(:post) { create(:post) }
  let(:file) { uploaded_image(filename: 'image.jpg', content_type: 'image/jpeg') }
  let(:attachments) do
    Media::AttachImagesService.new(record: post, files: [ file ]).call
    post.images
  end
  let(:builder) { described_class.new(attachments: attachments) }

  around do |example|
    original_public_api_url = Rails.application.config.x.public_api_url
    Rails.application.config.x.public_api_url = 'http://public.example.test'
    example.run
  ensure
    Rails.application.config.x.public_api_url = original_public_api_url
  end

  it 'returns public image payloads' do
    payload = result.first

    expect(payload).to include(id: post.images.first.id, width: 40, height: 40)
  end

  it 'returns image URLs without exposing storage internals' do
    payload = result.first

    expect(payload[:url]).to start_with('http://public.example.test/rails/active_storage/')
    expect(payload[:url]).not_to include('api:3000')
    expect(payload[:thumbnail_url]).to eq(payload[:url])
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
