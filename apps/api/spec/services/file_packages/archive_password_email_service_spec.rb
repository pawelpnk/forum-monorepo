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
  let(:production_env) { false }
  let(:builder_download_url) { 'https://files.example.test/builder-download' }

  around do |example|
    original_public_api_url = Rails.configuration.x.public_api_url
    Rails.configuration.x.public_api_url = 'https://files.example.test/'
    example.run
  ensure
    Rails.configuration.x.public_api_url = original_public_api_url
  end

  before do
    allow(Rails.env).to receive(:production?).and_return(production_env)
    allow(MailDelivery::DeliverEmailService).to receive(:new).and_return(delivery_service)
  end

  it 'delivers the ZIP password email with package metadata and non-production download URL' do
    call_service

    expect(MailDelivery::DeliverEmailService).to have_received(:new).with(expected_email_attributes)
    expect(delivery_service).to have_received(:call)
  end

  it 'uses the file package download URL builder in the email body' do
    stub_download_url_builder
    call_service

    expect_delivery_with_download_url(builder_download_url)
  end

  context 'when Rails is running in production' do
    let(:production_env) { true }

    it 'delivers the ZIP password email with the production API path in the download URL' do
      call_service

      expect(MailDelivery::DeliverEmailService).to have_received(:new).with(expected_email_attributes)
      expect(delivery_service).to have_received(:call)
    end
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
      "Download: #{expected_download_url}"
    ].join("\n")
  end

  def expected_download_url
    FilePackages::DownloadUrlBuilder.new(
      download_token: file_package.download_token
    ).call
  end

  def stub_download_url_builder
    builder = instance_double(
      FilePackages::DownloadUrlBuilder,
      call: builder_download_url
    )

    allow(FilePackages::DownloadUrlBuilder).to receive(:new)
      .with(download_token: file_package.download_token)
      .and_return(builder)
  end

  def expect_delivery_with_download_url(download_url)
    expect(MailDelivery::DeliverEmailService).to have_received(:new).with(
      hash_including(body_text: include("Download: #{download_url}"))
    )
  end
end
