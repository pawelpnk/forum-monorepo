RSpec.describe Media::ProcessAvatarService do
  subject(:call_service) { service.call }

  let(:user) { create(:user) }
  let(:file) { uploaded_fixture('avatar.jpg', 'image/jpeg') }
  let(:crop_params) { {} }
  let(:service) do
    described_class.new(user: user, file: file, crop_params: crop_params)
  end

  it 'attaches a processed avatar to the user' do
    expect { call_service }.to change(ActiveStorage::Attachment, :count).by(1)

    expect(user.avatar).to be_attached
    expect(user.avatar.blob.content_type).to eq('image/jpeg')
    expect(user.avatar.blob.metadata).to include('width' => 256, 'height' => 256)
  end

  it 'returns user for valid avatar processing' do
    expect(call_service).to eq(user)
  end

  it 'validates crop through avatar crop validator' do
    validator = instance_double(Media::AvatarCropValidator, call: nil)

    allow(Media::AvatarCropValidator).to receive(:new).and_return(validator)

    call_service

    expect_avatar_crop_validator_created
    expect(validator).to have_received(:call)
  end

  it 'cleans up processed tempfile after successful processing' do
    processed_file = processed_avatar_file
    processed_path = processed_file.path

    stub_image_processing(processed_file)

    expect(call_service).to eq(user)
    expect(File.exist?(processed_path)).to be(false)
  end

  it 'cleans up processed tempfile when blob creation raises' do
    processed_file = processed_avatar_file
    processed_path = processed_file.path
    original_error = StandardError.new('blob failed')

    stub_image_processing(processed_file)
    allow(ActiveStorage::Blob).to receive(:create_and_upload!).and_raise(original_error)

    expect_original_error(original_error)
    expect(File.exist?(processed_path)).to be(false)
  end

  it 'cleans up processed tempfile when avatar attach raises' do
    processed_file = processed_avatar_file
    processed_path = processed_file.path
    original_error = StandardError.new('attach failed')

    stub_image_processing(processed_file)
    allow(user.avatar).to receive(:attach).and_raise(original_error)

    expect_original_error(original_error)
    expect(File.exist?(processed_path)).to be(false)
  end

  it 'does not raise from cleanup when processed_file is nil' do
    original_error = StandardError.new('processing failed')

    allow(ImageProcessing::MiniMagick).to receive(:source).and_raise(original_error)

    expect_original_error(original_error)
  end

  it 'does not purge attached blob only because cleanup fails after attach' do
    processed_file = processed_avatar_file
    blob = active_storage_blob

    stub_image_processing_with_blob(processed_file, blob)
    allow(processed_file).to receive(:unlink).and_raise(StandardError)
    allow(blob).to receive(:purge).and_call_original

    expect(call_service).to eq(user)
    expect(blob).not_to have_received(:purge)
  end

  it 'purges created blob when an error happens before successful completion' do
    processed_file = processed_avatar_file
    blob = instance_double(ActiveStorage::Blob, purge: true)
    original_error = StandardError.new('attach failed')

    stub_image_processing_with_blob(processed_file, blob)
    allow(user.avatar).to receive(:attach).and_raise(original_error)

    expect_original_error(original_error)
    expect(blob).to have_received(:purge)
  end

  context 'with PNG upload' do
    let(:file) { uploaded_fixture('avatar.png', 'image/png') }

    it 'accepts PNG and stores a JPEG avatar' do
      call_service

      expect(user.avatar.blob.content_type).to eq('image/jpeg')
    end
  end

  context 'with crop params' do
    let(:crop_params) do
      {
        crop_x: 0,
        crop_y: 0,
        crop_width: 1,
        crop_height: 1
      }
    end

    it 'applies valid crop params' do
      call_service

      expect(user.avatar.blob.metadata).to include('width' => 256, 'height' => 256)
    end

    it 'applies crop geometry while processing' do
      processed_file = processed_avatar_file
      processor = stub_crop_image_processing(processed_file)

      expect(call_service).to eq(user)
      expect(processor).to have_received(:crop).with('1x1+0+0')
    end
  end

  context 'with crop outside image bounds' do
    let(:crop_params) do
      {
        crop_x: 0,
        crop_y: 0,
        crop_width: 2_000,
        crop_height: 2_000
      }
    end

    it 'raises a validation error' do
      expect { call_service }.to raise_error(ValidationError)
    end
  end

  context 'with unsupported content type' do
    let(:file) { uploaded_text_file(filename: 'avatar.gif', content_type: 'image/gif') }

    it 'raises a validation error' do
      expect { call_service }.to raise_error(ValidationError)
    end
  end

  def uploaded_fixture(filename, content_type)
    fixture_file_upload(Rails.root.join('spec/fixtures/files', filename), content_type)
  end

  def processed_avatar_file
    Tempfile.new([ 'processed-avatar', '.jpg' ]).tap do |tempfile|
      tempfile.binmode
      tempfile.write(File.binread(Rails.root.join('spec/fixtures/files/avatar.jpg')))
      tempfile.rewind
    end
  end

  def stub_image_processing(processed_file)
    processor = object_double(image_processor_object)

    allow(ImageProcessing::MiniMagick).to receive(:source).with(file.tempfile.path).and_return(processor)
    allow(processor).to receive(:resize_to_fill)
      .with(
        Media::ProcessAvatarService::AVATAR_SIZE,
        Media::ProcessAvatarService::AVATAR_SIZE
      )
      .and_return(processor)
    allow(processor).to receive(:convert).with('jpg').and_return(processor)
    allow(processor).to receive(:saver)
      .with(strip: true, quality: Media::ProcessAvatarService::JPEG_QUALITY)
      .and_return(processor)
    allow(processor).to receive(:call).and_return(processed_file)
  end

  def stub_crop_image_processing(processed_file)
    processor = object_double(image_processor_object)

    allow(ImageProcessing::MiniMagick).to receive(:source).with(file.tempfile.path).and_return(processor)
    allow(processor).to receive(:crop).with('1x1+0+0').and_return(processor)
    allow(processor).to receive(:resize_to_fill)
      .with(
        Media::ProcessAvatarService::AVATAR_SIZE,
        Media::ProcessAvatarService::AVATAR_SIZE
      )
      .and_return(processor)
    allow(processor).to receive(:convert).with('jpg').and_return(processor)
    allow(processor).to receive(:saver)
      .with(strip: true, quality: Media::ProcessAvatarService::JPEG_QUALITY)
      .and_return(processor)
    allow(processor).to receive(:call).and_return(processed_file)

    processor
  end

  def stub_image_processing_with_blob(processed_file, blob)
    stub_image_processing(processed_file)
    allow(ActiveStorage::Blob).to receive(:create_and_upload!).and_return(blob)
  end

  def image_processor_object
    Object.new.tap do |processor|
      %i[crop resize_to_fill convert saver call].each do |method|
        processor.define_singleton_method(method) { |*_args, **_kwargs| self }
      end
    end
  end

  def expect_avatar_crop_validator_created
    expect(Media::AvatarCropValidator).to have_received(:new).with(
      crop_params: crop_params,
      source_image: instance_of(MiniMagick::Image)
    )
  end

  def active_storage_blob
    ActiveStorage::Blob.create_and_upload!(
      io: StringIO.new('processed avatar'),
      filename: 'processed-avatar.jpg',
      content_type: 'image/jpeg'
    )
  end

  def expect_original_error(original_error)
    expect { call_service }.to raise_error do |error|
      expect(error).to be(original_error)
    end
  end

  def uploaded_text_file(filename:, content_type:)
    tempfile = Tempfile.new([ File.basename(filename, '.*'), File.extname(filename) ])
    tempfile.write('not an image')
    tempfile.rewind

    Rack::Test::UploadedFile.new(tempfile.path, content_type, original_filename: filename)
  end
end
