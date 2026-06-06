module MailDelivery
  class DeliverEmailService
    DEFAULT_MODE = 'demo_mailbox'.freeze
    SUPPORTED_MODES = %w[demo_mailbox smtp].freeze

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
      validate_mode
      validate_attributes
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

    def validate_mode
      return if SUPPORTED_MODES.include?(delivery_mode)

      raise ConfigurationError, "Unsupported mail delivery mode: #{delivery_mode}"
    end

    def validate_attributes
      errors = {}
      errors[:recipient_email] = [ "can't be blank" ] if recipient_email.blank?
      errors[:subject] = [ "can't be blank" ] if subject.blank?
      errors[:body_text] = [ "can't be blank" ] if body_text.blank?
      errors[:kind] = [ "can't be blank" ] if kind.blank?
      errors[:metadata] = [ 'must be an object' ] unless metadata.is_a?(Hash)

      raise ValidationError.new('Email delivery is invalid', details: errors) if errors.present?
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
      missing_keys = %w[SMTP_ADDRESS SMTP_PORT SMTP_USERNAME SMTP_PASSWORD SMTP_FROM].select do |key|
        ENV.fetch(key, nil).blank?
      end

      return if missing_keys.empty?

      raise ConfigurationError, "Missing SMTP configuration: #{missing_keys.join(', ')}"
    end

    def delivery_mode
      @delivery_mode ||= ENV.fetch('MAIL_DELIVERY_MODE', DEFAULT_MODE).presence || DEFAULT_MODE
    end
  end
end
