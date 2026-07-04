RSpec.describe Media::AttachImagesService do
  subject(:call_service) { service.call }

  let(:record) { create(:post) }
  let(:files) { [ uploaded_fixture('post-image.jpg', 'image/jpeg') ] }
  let(:service) { described_class.new(record: record, files: files) }

  it 'attaches processed images to the record' do
    expect { call_service }.to change(ActiveStorage::Attachment, :count).by(1)

    expect(record.images).to be_attached
    expect(record.images.first.blob.content_type).to eq('image/jpeg')
    expect(record.images.first.blob.metadata['width']).to be <= 1400
    expect(record.images.first.blob.metadata['height']).to be <= 1400
  end

  it 'validates images before processing and attaching' do
    validator = instance_double(Media::AttachImagesValidator, call: nil)

    allow(Media::AttachImagesValidator).to receive(:new).and_return(validator)

    call_service

    expect(Media::AttachImagesValidator).to have_received(:new).with(
      record: record,
      files: files
    )
    expect(validator).to have_received(:call)
  end

  context 'with too many images' do
    let(:files) do
      Array.new(6) { uploaded_fixture('post-image.jpg', 'image/jpeg') }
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
      allow(Media::AttachImagesValidator).to receive(:new)
      allow(Media::ProcessAttachmentImageService).to receive(:new)

      expect(call_service).to eq(record)
      expect(record.images).not_to be_attached
      expect(Media::AttachImagesValidator).not_to have_received(:new)
      expect(Media::ProcessAttachmentImageService).not_to have_received(:new)
    end
  end

  def uploaded_fixture(filename, content_type)
    fixture_file_upload(Rails.root.join('spec/fixtures/files', filename), content_type)
  end

  def uploaded_text_file(filename:, content_type:)
    tempfile = Tempfile.new([ File.basename(filename, '.*'), File.extname(filename) ])
    tempfile.write('<svg></svg>')
    tempfile.rewind

    Rack::Test::UploadedFile.new(tempfile.path, content_type, original_filename: filename)
  end
end
