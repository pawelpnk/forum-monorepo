require 'zip'

# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe FilePackages::BuildArchiveJob do
  subject(:perform_job) { described_class.new.perform(file_package.id, encrypted_password) }

  let(:user) { create(:user, email: 'owner@example.com') }
  let(:file_package) { create(:file_package, user: user, name: 'Secret docs') }
  let(:password) { 'custom-password-123' }
  let(:encrypted_password) { FilePackages::PasswordPayloadEncryptor.encrypt(password) }

  around do |example|
    original_public_api_url = Rails.configuration.x.public_api_url
    Rails.configuration.x.public_api_url = 'https://files.example.test/api/'
    example.run
  ensure
    Rails.configuration.x.public_api_url = original_public_api_url
  end

  before do
    file_package.source_files.attach(
      io: StringIO.new('alpha content'),
      filename: 'alpha.txt',
      content_type: 'text/plain'
    )
    file_package.source_files.attach(
      io: StringIO.new('beta content'),
      filename: 'beta.txt',
      content_type: 'text/plain'
    )
  end

  it 'creates an encrypted ZIP attachment without storing a password and sends a demo email' do
    expect { perform_job }.to change(DemoEmail, :count).by(1)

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
    expect do
      read_zip_entries(file_package.archive.download, 'wrong-password')
    end.to raise_error(StandardError)

    email = DemoEmail.latest.first
    expect(email).to have_attributes(
      recipient_email: 'owner@example.com',
      subject: 'ZIP password for Secret docs',
      kind: 'file_package_password'
    )
    expect(email.body_text).to include("Password: #{password}")
    expect(email.body_text).to include(
      "Download: https://files.example.test/api/file_packages/#{file_package.download_token}/download"
    )
    expect(email.body_text).not_to include('/api//file_packages')
    expect(email.metadata).to include(
      'file_package_id' => file_package.id,
      'download_token' => file_package.download_token
    )
  end

  context 'without a user-provided password' do
    let(:encrypted_password) { nil }

    it 'generates a password and sends it by demo email' do
      perform_job

      generated_password = DemoEmail.latest.first.body_text.match(/Password: (?<password>.+)$/)[:password]

      expect(generated_password.length).to be >= 24
      expect(file_package.reload.attributes.keys).not_to include('password_digest', 'password_hash')
      expect(file_package.attributes.values).not_to include(generated_password)
      expect(read_zip_entries(file_package.archive.download, generated_password)).to include('alpha.txt' => 'alpha content')
    end
  end

  it 'marks the package failed when ZIP creation fails' do
    file_package.source_files.purge

    perform_job

    expect(file_package.reload).to be_failed
    expect(file_package.failure_message).to include('must include at least one file')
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
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
