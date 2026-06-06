class ApplicationMailer < ActionMailer::Base
  default from: -> { ENV.fetch('SMTP_FROM', nil).presence || 'from@example.com' }
  layout 'mailer'
end
