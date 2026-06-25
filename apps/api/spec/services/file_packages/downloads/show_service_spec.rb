RSpec.describe FilePackages::Downloads::ShowService do
  subject(:call_service) do
    described_class.new(
      download_token: download_token,
      current_user: current_user
    ).call
  end

  let(:current_user) { nil }
  let(:download_token) { file_package.download_token }
  let(:user) { create(:user) }
  let(:file_package) { create(:file_package, user: user, name: 'Package docs', public_access: true) }

  before do
    attach_archive(file_package, content: 'zip-content')
    file_package.update!(status: FilePackage::READY_STATUS)
  end

  it 'returns a download payload' do
    expect(call_service).to eq(
      data: 'zip-content',
      filename: 'Package docs.zip',
      type: 'application/zip',
      disposition: 'attachment'
    )
  end

  it 'records the download' do
    expect { call_service }
      .to change { file_package.reload.download_count }.by(1)

    expect(file_package.reload.last_downloaded_at).to be_present
  end

  context 'when the token does not match a package' do
    let(:download_token) { 'missing-token' }

    it 'raises not found' do
      expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
    end
  end

  context 'when the package is not ready' do
    before do
      file_package.update!(status: FilePackage::PROCESSING_STATUS)
    end

    it 'raises conflict without recording a download' do
      expect do
        expect { call_service }.to raise_error(ConflictError)
      end.not_to change { file_package.reload.download_count }
    end
  end

  context 'when a private package is requested by another user' do
    let(:current_user) { create(:user) }

    before do
      file_package.update!(public_access: false)
    end

    it 'raises forbidden without recording a download' do
      expect do
        expect { call_service }.to raise_error(ForbiddenError, 'You cannot download this private package')
      end.not_to change { file_package.reload.download_count }
    end
  end

  def attach_archive(package, content:)
    package.archive.attach(
      io: StringIO.new(content),
      filename: package.archive_filename,
      content_type: 'application/zip'
    )
  end
end
