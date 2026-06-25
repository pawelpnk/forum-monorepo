RSpec.describe FilePackages::ArchiveBuilderService do
  subject(:call_service) do
    described_class.new(
      file_package: file_package,
      password: password
    ).call
  end

  let(:file_package) { create(:file_package, name: 'Secret docs') }
  let(:password) { 'zip-password' }
  let(:archive_buffer) { StringIO.new('zip-content').tap(&:read) }
  let(:source_files_validator) { instance_double(FilePackages::ArchiveSourceFilesValidator, call: true) }
  let(:zip_archive_builder) { instance_double(FilePackages::ZipArchiveBuilder, call: archive_buffer) }

  before do
    allow(FilePackages::ArchiveSourceFilesValidator).to receive(:new).and_return(source_files_validator)
    allow(FilePackages::ZipArchiveBuilder).to receive(:new).and_return(zip_archive_builder)
  end

  it 'calls the source files validator with the file package' do
    call_service

    expect(FilePackages::ArchiveSourceFilesValidator).to have_received(:new).with(
      file_package: file_package
    )
    expect(source_files_validator).to have_received(:call)
  end

  it 'calls the ZIP archive builder with the file package and password' do
    call_service

    expect(FilePackages::ZipArchiveBuilder).to have_received(:new).with(
      file_package: file_package,
      password: password
    )
    expect(zip_archive_builder).to have_received(:call)
  end

  it 'rewinds and attaches the returned buffer as the package archive' do
    call_service

    expect(file_package.archive).to be_attached
    expect(file_package.archive.download).to eq('zip-content')
  end

  it 'uses the package archive filename and ZIP content type' do
    call_service

    expect(file_package.archive.filename.to_s).to eq('Secret docs.zip')
    expect(file_package.archive.blob.content_type).to eq('application/zip')
  end
end
