RSpec.describe FilePackages::BuildArchiveJob do
  subject(:perform_job) { described_class.new.perform(file_package_id, encrypted_password) }

  let(:file_package_id) { 123 }
  let(:encrypted_password) { 'encrypted-password' }
  let(:service) { instance_double(FilePackages::BuildArchiveService, call: true) }

  before do
    allow(FilePackages::BuildArchiveService).to receive(:new).and_return(service)
  end

  it 'calls the archive build service with the file package id and encrypted password' do
    perform_job

    expect(FilePackages::BuildArchiveService).to have_received(:new).with(
      file_package_id: file_package_id,
      encrypted_password: encrypted_password
    )
    expect(service).to have_received(:call)
  end

  it 'passes nil encrypted_password when omitted' do
    described_class.new.perform(file_package_id)

    expect(FilePackages::BuildArchiveService).to have_received(:new).with(
      file_package_id: file_package_id,
      encrypted_password: nil
    )
  end
end
