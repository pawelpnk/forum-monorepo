require 'zip'

# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe FilePackages::BuildArchiveService do
  subject(:call_service) do
    described_class.new(
      file_package_id: file_package_id,
      encrypted_password: encrypted_password
    ).call
  end

  let(:user) { create(:user, email: 'owner@example.com') }
  let(:file_package) do
    create(
      :file_package,
      user: user,
      name: 'Secret docs',
      status: FilePackage::FAILED_STATUS,
      failure_message: 'previous failure'
    )
  end
  let(:file_package_id) { file_package.id }
  let(:password) { 'custom-password-123' }
  let(:encrypted_password) { FilePackages::PasswordPayloadEncryptor.encrypt(password) }

  around do |example|
    original_public_api_url = Rails.configuration.x.public_api_url
    Rails.configuration.x.public_api_url = 'https://files.example.test/'
    example.run
  ensure
    Rails.configuration.x.public_api_url = original_public_api_url
  end

  before do
    allow(Rails.env).to receive(:production?).and_return(false)
    attach_source_files(file_package)
  end

  it 'creates an encrypted ZIP attachment without storing a password and sends a demo email' do
    expect { call_service }.to change(DemoEmail, :count).by(1)

    file_package.reload
    expect(file_package).to be_ready
    expect(file_package.archive).to be_attached
    expect(file_package.archive.filename.to_s).to eq('Secret docs.zip')
    expect(file_package.attributes.keys).not_to include('password_digest', 'password_hash')
    expect(file_package.attributes.values).not_to include(password)
    expect(read_zip_entries(file_package.archive.download, password)).to eq(
      'alpha.txt' => 'alpha content',
      'beta.txt' => 'beta content'
    )
    expect_email_to_include_password_and_download_url
  end

  it 'finds the file package with user included' do
    stub_archive_workflow
    allow(FilePackage).to receive(:includes).with(:user).and_call_original

    call_service

    expect(FilePackage).to have_received(:includes).with(:user)
  end

  it 'resolves the password using the archive password resolver' do
    stub_archive_workflow

    call_service

    expect(FilePackages::ArchivePasswordResolver).to have_received(:new).with(
      encrypted_password: encrypted_password
    )
  end

  it 'marks the package as processing and clears failure_message before build' do
    stub_archive_workflow

    allow(archive_builder_service).to receive(:call) do
      file_package.reload
      expect(file_package).to be_processing
      expect(file_package.failure_message).to be_nil
    end

    call_service
  end

  it 'calls the archive builder with the file package and resolved password' do
    stub_archive_workflow

    call_service

    expect(FilePackages::ArchiveBuilderService).to have_received(:new).with(
      file_package: file_package,
      password: password
    )
    expect(archive_builder_service).to have_received(:call)
  end

  it 'marks the package as ready and clears failure_message after build' do
    stub_archive_workflow

    call_service

    expect(file_package.reload).to be_ready
    expect(file_package.failure_message).to be_nil
  end

  it 'delivers the password email after a successful build' do
    stub_archive_workflow

    call_service

    expect(FilePackages::ArchivePasswordEmailService).to have_received(:new).with(
      file_package: file_package,
      password: password
    )
    expect(archive_password_email_service).to have_received(:call)
  end

  context 'without a user-provided password' do
    let(:encrypted_password) { nil }

    it 'generates a password and sends it by demo email' do
      call_service

      generated_password = DemoEmail.latest.first.body_text.match(/Password: (?<password>.+)$/)[:password]

      expect(generated_password.length).to be >= 24
      expect(file_package.reload.attributes.keys).not_to include('password_digest', 'password_hash')
      expect(file_package.attributes.values).not_to include(generated_password)
      expect(read_zip_entries(file_package.archive.download, generated_password)).to include('alpha.txt' => 'alpha content')
    end
  end

  context 'when the file package cannot be found' do
    let(:file_package_id) { 0 }

    it 'ignores the not found error' do
      expect(call_service).to be_nil
    end
  end

  context 'when archive building raises an error' do
    let(:build_error) { StandardError.new('boom') }

    before do
      stub_archive_workflow
      allow(archive_builder_service).to receive(:call).and_raise(build_error)
      allow(Rails.logger).to receive(:error)
    end

    it 'handles failure, logs the error, and does not re-raise' do
      expect { call_service }.not_to raise_error
      expect(FilePackages::BuildFailureHandler).to have_received(:new).with(
        file_package: file_package,
        error: build_error
      )
      expect(build_failure_handler).to have_received(:call)
      expect(Rails.logger).to have_received(:error).with('File package build failed: StandardError: boom')
    end
  end

  it 'marks the package failed when ZIP creation fails' do
    file_package.source_files.purge

    call_service

    expect(file_package.reload).to be_failed
    expect(file_package.failure_message).to include('must include at least one file')
  end

  def stub_archive_workflow
    allow(FilePackages::ArchivePasswordResolver).to receive(:new).and_return(password_resolver)
    allow(FilePackages::ArchiveBuilderService).to receive(:new).and_return(archive_builder_service)
    allow(FilePackages::ArchivePasswordEmailService).to receive(:new).and_return(archive_password_email_service)
    allow(FilePackages::BuildFailureHandler).to receive(:new).and_return(build_failure_handler)
  end

  def password_resolver
    @password_resolver ||= instance_double(FilePackages::ArchivePasswordResolver, call: password)
  end

  def archive_builder_service
    @archive_builder_service ||= instance_double(FilePackages::ArchiveBuilderService, call: true)
  end

  def archive_password_email_service
    @archive_password_email_service ||= instance_double(FilePackages::ArchivePasswordEmailService, call: true)
  end

  def build_failure_handler
    @build_failure_handler ||= instance_double(FilePackages::BuildFailureHandler, call: true)
  end

  def attach_source_files(package)
    package.source_files.attach(
      io: StringIO.new('alpha content'),
      filename: 'alpha.txt',
      content_type: 'text/plain'
    )
    package.source_files.attach(
      io: StringIO.new('beta content'),
      filename: 'beta.txt',
      content_type: 'text/plain'
    )
  end

  def expect_email_to_include_password_and_download_url
    email = DemoEmail.latest.first
    expect(email).to have_attributes(
      recipient_email: 'owner@example.com',
      subject: 'ZIP password for Secret docs',
      kind: 'file_package_password'
    )
    expect(email.body_text).to include("Password: #{password}")
    expect(email.body_text).to include(
      "Download: #{download_url_for(file_package)}"
    )
    expect(email.body_text).not_to include('//file_packages')
    expect(email.metadata).to include(
      'file_package_id' => file_package.id,
      'download_token' => file_package.download_token
    )
  end

  def read_zip_entries(zip_content, password)
    entries = {}
    decrypter = Zip::TraditionalDecrypter.new(password)

    Zip::InputStream.open(StringIO.new(zip_content), decrypter: decrypter) do |input|
      while (entry = input.get_next_entry)
        entries[entry.name] = input.read
      end
    end

    entries
  end

  def download_url_for(package)
    FilePackages::DownloadUrlBuilder.new(
      download_token: package.download_token
    ).call
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
