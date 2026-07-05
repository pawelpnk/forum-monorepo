RSpec.describe Media::ProcessAttachmentImageService do
  subject(:call_service) { described_class.new(file: file).call }

  let(:file) { uploaded_fixture('post-image.jpg', 'image/jpeg') }

  it 'returns an ActiveStorage blob for a valid image' do
    blob = call_service

    expect(blob).to be_a(ActiveStorage::Blob)
    expect(blob.content_type).to eq('image/jpeg')
    expect(blob.metadata['width']).to be <= Media::ProcessAttachmentImageService::MAX_DIMENSION
    expect(blob.metadata['height']).to be <= Media::ProcessAttachmentImageService::MAX_DIMENSION
  end

  it 'cleans up processed tempfile after successful processing' do
    processed_file = processed_image_file
    processed_path = processed_file.path

    stub_image_processing(processed_file)

    expect(call_service).to be_a(ActiveStorage::Blob)
    expect(File.exist?(processed_path)).to be(false)
  end

  it 'cleans up processed tempfile when dimension reading raises' do
    processed_file = processed_image_file
    processed_path = processed_file.path
    original_error = StandardError.new('dimension failed')

    stub_image_processing(processed_file)
    allow(MiniMagick::Image).to receive(:open).with(processed_path).and_raise(original_error)

    expect_original_error(original_error)
    expect(File.exist?(processed_path)).to be(false)
  end

  it 'cleans up processed tempfile when blob creation raises' do
    processed_file = processed_image_file
    processed_path = processed_file.path
    original_error = StandardError.new('blob failed')

    stub_image_processing(processed_file)
    allow(ActiveStorage::Blob).to receive(:create_and_upload!).and_raise(original_error)

    expect_original_error(original_error)
    expect(File.exist?(processed_path)).to be(false)
  end

  it 'does not raise from cleanup when processed_file is nil' do
    original_error = StandardError.new('processing failed')

    allow(ImageProcessing::MiniMagick).to receive(:source).and_raise(original_error)

    expect_original_error(original_error)
  end

  def uploaded_fixture(filename, content_type)
    fixture_file_upload(Rails.root.join('spec/fixtures/files', filename), content_type)
  end

  def processed_image_file
    Tempfile.new([ 'processed-image', '.jpg' ]).tap do |tempfile|
      tempfile.binmode
      tempfile.write(File.binread(Rails.root.join('spec/fixtures/files/post-image.jpg')))
      tempfile.rewind
    end
  end

  def stub_image_processing(processed_file)
    processor = object_double(image_processor_object)

    allow(ImageProcessing::MiniMagick).to receive(:source).with(file.tempfile.path).and_return(processor)
    allow(processor).to receive(:resize_to_limit)
      .with(
        Media::ProcessAttachmentImageService::MAX_DIMENSION,
        Media::ProcessAttachmentImageService::MAX_DIMENSION
      )
      .and_return(processor)
    allow(processor).to receive(:convert).with('jpg').and_return(processor)
    allow(processor).to receive(:saver)
      .with(strip: true, quality: Media::ProcessAttachmentImageService::JPEG_QUALITY)
      .and_return(processor)
    allow(processor).to receive(:call).and_return(processed_file)
  end

  def image_processor_object
    Object.new.tap do |processor|
      %i[resize_to_limit convert saver call].each do |method|
        processor.define_singleton_method(method) { |*_args, **_kwargs| self }
      end
    end
  end

  def expect_original_error(original_error)
    expect { call_service }.to raise_error do |error|
      expect(error).to be(original_error)
    end
  end
end
