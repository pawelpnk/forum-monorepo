RSpec.describe Media::ImagePayloadBuilder do
  subject(:result) { builder.call }

  let(:record) { create(:post) }
  let(:file) { fixture_file_upload(Rails.root.join('spec/fixtures/files/post-image.jpg'), 'image/jpeg') }
  let(:attachments) do
    Media::AttachImagesService.new(record: record, files: [ file ]).call
    record.images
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

    expect(payload).to include(id: record.images.first.id, width: 640, height: 360)
  end

  it 'returns image URLs without exposing storage internals' do
    payload = result.first

    expect(payload[:url]).to start_with('http://public.example.test/rails/active_storage/')
    expect(payload[:url]).not_to include('api:3000')
    expect(payload[:thumbnail_url]).to eq(payload[:url])
  end

  context 'when public API URL uses the production HTTPS proxy origin' do
    around do |example|
      original_public_api_url = Rails.application.config.x.public_api_url
      Rails.application.config.x.public_api_url = 'https://henryk164-20164.wykr.es'
      example.run
    ensure
      Rails.application.config.x.public_api_url = original_public_api_url
    end

    context 'with a post image' do
      let(:record) { create(:post) }

      it 'uses the production HTTPS origin in the image URL' do
        payload = result.first

        expect(payload[:url]).to start_with('https://henryk164-20164.wykr.es/rails/active_storage/')
      end
    end

    context 'with a lounge post image' do
      let(:record) { create(:lounge_post) }

      it 'uses the production HTTPS origin in the image URL' do
        payload = result.first

        expect(payload[:url]).to start_with('https://henryk164-20164.wykr.es/rails/active_storage/')
      end
    end

    context 'with a message image' do
      let(:record) { create(:message) }

      it 'uses the production HTTPS origin in the image URL' do
        payload = result.first

        expect(payload[:url]).to start_with('https://henryk164-20164.wykr.es/rails/active_storage/')
      end
    end
  end

  context 'when public API URL has no custom port' do
    around do |example|
      original_public_api_url = Rails.application.config.x.public_api_url
      Rails.application.config.x.public_api_url = 'https://forum.example.test'
      example.run
    ensure
      Rails.application.config.x.public_api_url = original_public_api_url
    end

    it 'does not add an unnecessary port to the image URL' do
      payload = result.first

      expect(payload[:url]).to start_with('https://forum.example.test/rails/active_storage/')
      expect(payload[:url]).not_to include(':443')
    end
  end
end
