module MailDelivery
  class DeliverEmailValidator
    SUPPORTED_MODES = %w[demo_mailbox smtp].freeze

    def initialize(delivery_mode:, recipient_email:, subject:, body_text:, kind:, metadata:)
      @delivery_mode = delivery_mode
      @recipient_email = recipient_email
      @subject = subject
      @body_text = body_text
      @kind = kind
      @metadata = metadata
    end

    def call
      validate_mode
      validate_attributes
    end

    private

    attr_reader :delivery_mode, :recipient_email, :subject, :body_text, :kind, :metadata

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
  end
end
