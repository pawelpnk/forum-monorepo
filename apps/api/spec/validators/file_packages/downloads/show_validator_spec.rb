RSpec.describe FilePackages::Downloads::ShowValidator do
  subject(:call_validator) do
    described_class.new(
      file_package: file_package,
      current_user: current_user
    ).call
  end

  let(:current_user) { nil }
  let(:user) { create(:user) }
  let(:file_package) { create(:file_package, user: user, public_access: true) }

  before do
    attach_archive(file_package)
    file_package.update!(status: FilePackage::READY_STATUS)
  end

  it 'allows a ready public package for a guest' do
    expect(call_validator).to be_nil
  end

  context 'when the package is private and requested by its owner' do
    let(:current_user) { user }

    before do
      file_package.update!(public_access: false)
    end

    it 'allows the download' do
      expect(call_validator).to be_nil
    end
  end

  context 'when the package is not ready' do
    before do
      file_package.update!(status: FilePackage::PROCESSING_STATUS)
    end

    it 'raises a file_package_not_ready conflict' do
      expect { call_validator }.to raise_error(ConflictError) { |error|
        expect(error.message).to eq('File package is not ready for download')
        expect(error.code).to eq('file_package_not_ready')
        expect(error.details).to eq(status: FilePackage::PROCESSING_STATUS)
      }
    end
  end

  context 'when a private package is requested by a guest' do
    before do
      file_package.update!(public_access: false)
    end

    it 'raises forbidden' do
      expect { call_validator }.to raise_error(ForbiddenError, 'You cannot download this private package')
    end
  end

  def attach_archive(package)
    package.archive.attach(
      io: StringIO.new('zip-content'),
      filename: package.archive_filename,
      content_type: 'application/zip'
    )
  end
end
