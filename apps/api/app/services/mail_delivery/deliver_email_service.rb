module MailDelivery
  class DeliverEmailService
    DEFAULT_MODE = 'demo_mailbox'.freeze

    def initialize(recipient_email:, subject:, body_text:, kind:, body_html: nil, metadata: {})
      @recipient_email = recipient_email
      @subject = subject
      @body_text = body_text
      @body_html = body_html
      @kind = kind
      @metadata = metadata
    end

    def call
      normalize_attributes
      validate_email_delivery
      deliver_email
    end

    private

    attr_reader :recipient_email, :subject, :body_text, :body_html, :kind, :metadata

    def normalize_attributes
      @recipient_email = recipient_email.to_s.strip.downcase
      @subject = subject.to_s.strip
      @body_text = body_text.to_s
      @body_html = body_html.presence
      @kind = kind.to_s.strip
      @metadata = metadata.presence || {}
    end

    def validate_email_delivery
      MailDelivery::DeliverEmailValidator.new(
        delivery_mode: delivery_mode,
        recipient_email: recipient_email,
        subject: subject,
        body_text: body_text,
        kind: kind,
        metadata: metadata
      ).call
    end

    def deliver_email
      return deliver_demo_email if delivery_mode == 'demo_mailbox'

      deliver_smtp_email
    end

    def deliver_demo_email
      DemoEmail.create!(
        recipient_email: recipient_email,
        subject: subject,
        body_text: body_text,
        body_html: body_html,
        kind: kind,
        metadata: metadata
      )
    end

    def deliver_smtp_email
      validate_smtp_configuration

      MailDeliveryMailer.generic_email(
        recipient_email: recipient_email,
        subject: subject,
        body_text: body_text,
        body_html: body_html
      ).deliver_now
    end

    def validate_smtp_configuration
      MailDelivery::SmtpConfigurationValidator.new.call
    end

    def delivery_mode
      @delivery_mode ||= ENV.fetch('MAIL_DELIVERY_MODE', DEFAULT_MODE).presence || DEFAULT_MODE
    end
  end
end
