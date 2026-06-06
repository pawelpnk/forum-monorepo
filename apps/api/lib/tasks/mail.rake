namespace :mail do
  desc 'Send a transactional SMTP test email'
  task :test, [ :recipient ] => :environment do |_task, args|
    recipient = args[:recipient].to_s.strip

    raise ArgumentError, 'Usage: bin/rails mail:test[recipient@example.com]' if recipient.blank?

    timestamp = Time.current
    body_text = <<~TEXT
      Forum email delivery test

      Application: Forum
      Environment: #{Rails.env}
      Timestamp: #{timestamp.iso8601}
    TEXT

    MailDelivery::DeliverEmailService.new(
      recipient_email: recipient,
      subject: 'Forum email delivery test',
      body_text: body_text,
      kind: 'test_email',
      metadata: {
        source: 'mail:test',
        environment: Rails.env,
        timestamp: timestamp.iso8601
      }
    ).call

    puts "Sent test email to #{recipient} using #{ENV.fetch('MAIL_DELIVERY_MODE', MailDelivery::DeliverEmailService::DEFAULT_MODE)} mode"
  end
end
