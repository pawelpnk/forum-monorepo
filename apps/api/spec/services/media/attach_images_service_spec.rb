require 'mini_magick'

RSpec.describe Media::AttachImagesService do
  subject(:call_service) { service.call }

  let(:record) { create(:post) }
  let(:files) { [ uploaded_image(filename: 'image.jpg', content_type: 'image/jpeg') ] }
  let(:service) { described_class.new(record: record, files: files) }

  it 'attaches processed images to the record' do
    expect { call_service }.to change(ActiveStorage::Attachment, :count).by(1)

    expect(record.images).to be_attached
    expect(record.images.first.blob.content_type).to eq('image/jpeg')
    expect(record.images.first.blob.metadata['width']).to be <= 1400
    expect(record.images.first.blob.metadata['height']).to be <= 1400
  end

  context 'with too many images' do
    let(:files) do
      Array.new(6) { |index| uploaded_image(filename: "image-#{index}.jpg", content_type: 'image/jpeg') }
    end

    it 'raises a validation error and does not attach images' do
      expect { call_service }.to raise_error(ValidationError)
      expect(record.images).not_to be_attached
    end
  end

  context 'with unsupported image type' do
    let(:files) { [ uploaded_text_file(filename: 'image.svg', content_type: 'image/svg+xml') ] }

    it 'raises a validation error and does not attach images' do
      expect { call_service }.to raise_error(ValidationError)
      expect(record.images).not_to be_attached
    end
  end

  context 'with no files' do
    let(:files) { [] }

    it 'returns the record without attaching images' do
      expect(call_service).to eq(record)
      expect(record.images).not_to be_attached
    end
  end

  def uploaded_image(filename:, content_type:)
    tempfile = Tempfile.new([ File.basename(filename, '.*'), File.extname(filename) ])
    create_image(tempfile.path, width: 1600, height: 1200)

    Rack::Test::UploadedFile.new(tempfile.path, content_type, original_filename: filename)
  end

  def uploaded_text_file(filename:, content_type:)
    tempfile = Tempfile.new([ File.basename(filename, '.*'), File.extname(filename) ])
    tempfile.write('<svg></svg>')
    tempfile.rewind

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
