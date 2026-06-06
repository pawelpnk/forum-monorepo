require 'rake'

RSpec.describe 'mail rake tasks', type: :task do
  subject(:invoke_task) { Rake::Task['mail:test'].invoke(*task_args) }

  let(:delivery_service) { instance_double(MailDelivery::DeliverEmailService, call: true) }
  let(:recipient) { 'recipient@example.com' }
  let(:task_args) { [ recipient ] }
  let(:expected_delivery_attributes) do
    {
      recipient_email: recipient,
      subject: 'Forum email delivery test',
      body_text: include('Application: Forum', "Environment: #{Rails.env}"),
      kind: 'test_email',
      metadata: include(
        source: 'mail:test',
        environment: Rails.env,
        timestamp: kind_of(String)
      )
    }
  end

  before do
    Rails.application.load_tasks unless Rake::Task.task_defined?('mail:test')
    Rake::Task['mail:test'].reenable
    allow($stdout).to receive(:puts)
    allow(MailDelivery::DeliverEmailService).to receive(:new).and_return(delivery_service)
  end

  it 'uses the mail delivery abstraction' do
    invoke_task

    expect(MailDelivery::DeliverEmailService).to have_received(:new).with(expected_delivery_attributes)
  end

  it 'calls delivery service' do
    invoke_task

    expect(delivery_service).to have_received(:call)
  end

  it 'prints a success message' do
    invoke_task

    expect($stdout).to have_received(:puts).with(
      "Sent test email to #{recipient} using #{MailDelivery::DeliverEmailService::DEFAULT_MODE} mode"
    )
  end

  context 'without a recipient' do
    let(:task_args) { [] }

    it 'raises a usage error' do
      expect { invoke_task }.to raise_error(
        ArgumentError,
        'Usage: bin/rails mail:test[recipient@example.com]'
      )
    end
  end
end
