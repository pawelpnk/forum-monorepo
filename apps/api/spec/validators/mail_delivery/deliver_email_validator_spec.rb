RSpec.describe MailDelivery::DeliverEmailValidator do
  subject(:call_validator) do
    described_class.new(
      delivery_mode: delivery_mode,
      recipient_email: recipient_email,
      subject: email_subject,
      body_text: body_text,
      kind: kind,
      metadata: metadata
    ).call
  end

  let(:delivery_mode) { 'demo_mailbox' }
  let(:recipient_email) { 'recipient@example.com' }
  let(:email_subject) { 'Test subject' }
  let(:body_text) { 'Test body' }
  let(:kind) { 'test_email' }
  let(:metadata) { { source: 'spec' } }

  it 'does not raise for valid demo mailbox payload' do
    expect { call_validator }.not_to raise_error
  end

  context 'with smtp mode' do
    let(:delivery_mode) { 'smtp' }

    it 'does not raise for valid smtp payload' do
      expect { call_validator }.not_to raise_error
    end
  end

  context 'with unsupported delivery mode' do
    let(:delivery_mode) { 'space_mail' }

    it 'raises configuration error' do
      expect { call_validator }.to raise_error(
        MailDelivery::ConfigurationError,
        'Unsupported mail delivery mode: space_mail'
      )
    end
  end

  context 'with blank recipient email' do
    let(:recipient_email) { '' }

    it 'adds recipient email error' do
      expect_validation_details(recipient_email: [ "can't be blank" ])
    end
  end

  context 'with blank subject' do
    let(:email_subject) { '' }

    it 'adds subject error' do
      expect_validation_details(subject: [ "can't be blank" ])
    end
  end

  context 'with blank body text' do
    let(:body_text) { '' }

    it 'adds body text error' do
      expect_validation_details(body_text: [ "can't be blank" ])
    end
  end

  context 'with blank kind' do
    let(:kind) { '' }

    it 'adds kind error' do
      expect_validation_details(kind: [ "can't be blank" ])
    end
  end

  context 'with non-hash metadata' do
    let(:metadata) { [ 'invalid' ] }

    it 'adds metadata error' do
      expect_validation_details(metadata: [ 'must be an object' ])
    end
  end

  context 'with multiple invalid attributes' do
    let(:recipient_email) { '' }
    let(:email_subject) { '' }
    let(:body_text) { '' }
    let(:kind) { '' }
    let(:metadata) { [ 'invalid' ] }

    it 'collects all validation errors' do
      expect_validation_details(
        recipient_email: [ "can't be blank" ],
        subject: [ "can't be blank" ],
        body_text: [ "can't be blank" ],
        kind: [ "can't be blank" ],
        metadata: [ 'must be an object' ]
      )
    end
  end

  def expect_validation_details(details)
    expect { call_validator }.to raise_error(ValidationError) { |error|
      expect(error.message).to eq('Email delivery is invalid')
      expect(error.details).to eq(details)
    }
  end
end
