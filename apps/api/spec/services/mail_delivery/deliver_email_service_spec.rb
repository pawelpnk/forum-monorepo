RSpec.describe MailDelivery::DeliverEmailService do
  subject(:call_service) { service.call }

  let(:service) do
    described_class.new(
      recipient_email: 'Recipient@Example.com ',
      subject: 'Test subject',
      body_text: 'Test body',
      kind: 'test_email',
      metadata: { source: 'spec' }
    )
  end

  let(:mail_delivery_mode) { 'demo_mailbox' }
  let(:smtp_address) { nil }
  let(:smtp_port) { nil }
  let(:smtp_username) { nil }
  let(:smtp_password) { nil }
  let(:smtp_from) { nil }

  around do |example|
    with_env(
      'MAIL_DELIVERY_MODE' => mail_delivery_mode,
      'SMTP_ADDRESS' => smtp_address,
      'SMTP_PORT' => smtp_port,
      'SMTP_USERNAME' => smtp_username,
      'SMTP_PASSWORD' => smtp_password,
      'SMTP_FROM' => smtp_from
    ) do
      example.run
    end
  end

  it 'creates demo email in demo mailbox mode' do
    expect { call_service }.to change(DemoEmail, :count).by(1)
    expect(DemoEmail.last).to have_attributes(
      recipient_email: 'recipient@example.com',
      subject: 'Test subject',
      kind: 'test_email',
      metadata: { 'source' => 'spec' }
    )
  end

  it 'validates normalized attributes before delivery' do
    validator = instance_double(MailDelivery::DeliverEmailValidator, call: nil)

    allow(MailDelivery::DeliverEmailValidator).to receive(:new).and_return(validator)

    call_service

    expect(MailDelivery::DeliverEmailValidator).to have_received(:new).with(
      delivery_mode: 'demo_mailbox',
      recipient_email: 'recipient@example.com',
      subject: 'Test subject',
      body_text: 'Test body',
      kind: 'test_email',
      metadata: { source: 'spec' }
    )
    expect(validator).to have_received(:call)
  end

  context 'with unsupported mode' do
    let(:mail_delivery_mode) { 'space_mail' }

    it 'raises configuration error' do
      expect { call_service }.to raise_error(
        MailDelivery::ConfigurationError,
        'Unsupported mail delivery mode: space_mail'
      )
    end
  end

  context 'with invalid attributes' do
    let(:service) do
      described_class.new(
        recipient_email: '',
        subject: '',
        body_text: '',
        kind: '',
        metadata: []
      )
    end

    it 'raises validation error' do
      expect { call_service }.to raise_error(ValidationError, 'Email delivery is invalid')
    end
  end

  context 'with smtp mode' do
    let(:mail_delivery_mode) { 'smtp' }
    let(:smtp_address) { 'smtp-relay.brevo.com' }
    let(:smtp_port) { '587' }
    let(:smtp_username) { 'smtp-user' }
    let(:smtp_password) { 'smtp-password' }
    let(:smtp_from) { 'no-reply@example.com' }
    let(:message_delivery) { instance_double(ActionMailer::MessageDelivery, deliver_now: true) }
    let(:smtp_attributes) do
      {
        recipient_email: 'recipient@example.com',
        subject: 'Test subject',
        body_text: 'Test body',
        body_html: nil
      }
    end

    before do
      allow(MailDeliveryMailer).to receive(:generic_email).and_return(message_delivery)
    end

    it 'sends through smtp adapter without creating demo email' do
      expect { call_service }.not_to change(DemoEmail, :count)
      expect(MailDeliveryMailer).to have_received(:generic_email).with(smtp_attributes)
    end

    it 'delivers generated smtp email' do
      call_service

      expect(message_delivery).to have_received(:deliver_now)
    end

    it 'validates smtp configuration before sending' do
      validator = instance_double(MailDelivery::SmtpConfigurationValidator)

      allow(MailDelivery::SmtpConfigurationValidator).to receive(:new).and_return(validator)
      expect(validator).to receive(:call).ordered
      expect(MailDeliveryMailer).to receive(:generic_email).with(smtp_attributes).ordered.and_return(message_delivery)

      call_service
    end
  end

  context 'with smtp mode missing configuration' do
    let(:mail_delivery_mode) { 'smtp' }

    it 'raises configuration error' do
      expect { call_service }.to raise_error(
        MailDelivery::ConfigurationError,
        /Missing SMTP configuration/
      )
    end
  end

  it 'does not validate smtp configuration in demo mailbox mode' do
    allow(MailDelivery::SmtpConfigurationValidator).to receive(:new)

    call_service

    expect(MailDelivery::SmtpConfigurationValidator).not_to have_received(:new)
  end

  def with_env(values)
    previous_values = values.to_h { |key, _value| [ key, ENV.fetch(key, nil) ] }
    values.each do |key, value|
      value.nil? ? ENV.delete(key) : ENV[key] = value
    end
    yield
  ensure
    previous_values.each do |key, value|
      value.nil? ? ENV.delete(key) : ENV[key] = value
    end
  end
end
