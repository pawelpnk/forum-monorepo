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

  def uploaded_text_file(filename:, content_type:)
    tempfile = Tempfile.new([ File.basename(filename, '.*'), File.extname(filename) ])
    tempfile.write('not an image')
    tempfile.rewind

    Rack::Test::UploadedFile.new(tempfile.path, content_type, original_filename: filename)
  end
end
