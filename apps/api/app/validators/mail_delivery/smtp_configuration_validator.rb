module MailDelivery
  class SmtpConfigurationValidator
    REQUIRED_KEYS = %w[SMTP_ADDRESS SMTP_PORT SMTP_USERNAME SMTP_PASSWORD SMTP_FROM].freeze

    def call
      return if missing_keys.empty?

      raise ConfigurationError, "Missing SMTP configuration: #{missing_keys.join(', ')}"
    end

    private

    def missing_keys
      @missing_keys ||= REQUIRED_KEYS.select do |key|
        ENV.fetch(key, nil).blank?
      end
    end
  end
end
