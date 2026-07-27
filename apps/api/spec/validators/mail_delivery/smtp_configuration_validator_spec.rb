RSpec.describe MailDelivery::SmtpConfigurationValidator do
  subject(:call_validator) { described_class.new.call }

  let(:smtp_address) { 'smtp-relay.brevo.com' }
  let(:smtp_port) { '587' }
  let(:smtp_username) { 'smtp-user' }
  let(:smtp_password) { 'smtp-password' }
  let(:smtp_from) { 'no-reply@example.com' }

  around do |example|
    with_env(
      'SMTP_ADDRESS' => smtp_address,
      'SMTP_PORT' => smtp_port,
      'SMTP_USERNAME' => smtp_username,
      'SMTP_PASSWORD' => smtp_password,
      'SMTP_FROM' => smtp_from
    ) do
      example.run
    end
  end

  it 'does not raise when all required ENV keys are present' do
    expect { call_validator }.not_to raise_error
  end

  context 'when one required key is missing' do
    let(:smtp_password) { nil }

    it 'raises configuration error' do
      expect { call_validator }.to raise_error(
        MailDelivery::ConfigurationError,
        'Missing SMTP configuration: SMTP_PASSWORD'
      )
    end
  end

  context 'when multiple required keys are missing' do
    let(:smtp_address) { nil }
    let(:smtp_username) { nil }
    let(:smtp_from) { nil }

    it 'raises configuration error with missing keys in required order' do
      expect { call_validator }.to raise_error(
        MailDelivery::ConfigurationError,
        'Missing SMTP configuration: SMTP_ADDRESS, SMTP_USERNAME, SMTP_FROM'
      )
    end
  end

  context 'when required keys are blank' do
    let(:smtp_port) { '' }
    let(:smtp_password) { '   ' }

    it 'treats blank ENV values as missing' do
      expect { call_validator }.to raise_error(
        MailDelivery::ConfigurationError,
        'Missing SMTP configuration: SMTP_PORT, SMTP_PASSWORD'
      )
    end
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
