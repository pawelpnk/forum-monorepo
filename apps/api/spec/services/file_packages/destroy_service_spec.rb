RSpec.describe FilePackages::DestroyService do
  subject(:call_service) do
    described_class.new(
      user: user,
      id: id
    ).call
  end

  let(:user) { create(:user) }
  let(:file_package) { create(:file_package, user: user) }
  let(:id) { file_package.id }

  before do
    file_package.source_files.attach(
      io: StringIO.new('source-content'),
      filename: 'source.txt',
      content_type: 'text/plain'
    )
    file_package.archive.attach(
      io: StringIO.new('zip-content'),
      filename: file_package.archive_filename,
      content_type: 'application/zip'
    )
  end

  it 'finds, validates ownership, destroys the package, and purges attachments' do
    expect { call_service }.to change(FilePackage, :count).by(-1)
      .and change(ActiveStorage::Blob, :count).by(-2)
  end

  it 'validates ownership using the ownership validator' do
    validator = instance_double(FilePackages::OwnershipValidator, call: nil)

    allow(FilePackages::OwnershipValidator).to receive(:new).and_return(validator)

    call_service

    expect(FilePackages::OwnershipValidator).to have_received(:new).with(
      file_package: file_package,
      user: user
    )
  end

  context 'when the user does not own the file package' do
    let(:file_package) { create(:file_package) }

    it 'raises forbidden without destroying the package' do
      expect do
        expect { call_service }.to raise_error(ForbiddenError, 'You can only manage your own packages')
      end.not_to change(FilePackage, :count)
    end
  end

  context 'when the id does not match a file package' do
    let(:id) { 0 }

    it 'raises not found' do
      expect { call_service }.to raise_error(ActiveRecord::RecordNotFound)
    end
  end
end
