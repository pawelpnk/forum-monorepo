RSpec.describe FilePackages::ArchivePasswordEmailService do
  subject(:call_service) do
    described_class.new(
      file_package: file_package,
      password: password
    ).call
  end

  let(:user) { create(:user, email: 'owner@example.com') }
  let(:file_package) { create(:file_package, user: user, name: 'Secret docs') }
  let(:password) { 'custom-password-123' }
  let(:delivery_service) { instance_double(MailDelivery::DeliverEmailService, call: true) }

  around do |example|
    original_public_api_url = Rails.configuration.x.public_api_url
    Rails.configuration.x.public_api_url = 'https://files.example.test/api/'
    example.run
  ensure
    Rails.configuration.x.public_api_url = original_public_api_url
  end

  before do
    allow(MailDelivery::DeliverEmailService).to receive(:new).and_return(delivery_service)
  end

  it 'delivers the ZIP password email with package metadata and absolute download URL' do
    call_service

    expect(MailDelivery::DeliverEmailService).to have_received(:new).with(expected_email_attributes)
    expect(delivery_service).to have_received(:call)
  end

  def expected_email_attributes
    {
      recipient_email: 'owner@example.com',
      subject: 'ZIP password for Secret docs',
      body_text: email_body,
      kind: 'file_package_password',
      metadata: {
        file_package_id: file_package.id,
        download_token: file_package.download_token
      }
    }
  end

  def email_body
    [
      'Package: Secret docs',
      'Password: custom-password-123',
      "Download: https://files.example.test/api/file_packages/#{file_package.download_token}/download"
    ].join("\n")
  end
end
