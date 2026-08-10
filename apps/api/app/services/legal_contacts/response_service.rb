module LegalContacts
  class ResponseService
    FALLBACK_ADMINISTRATOR_NAME = 'Demo Administrator'.freeze
    FALLBACK_CONTACT_EMAIL = 'legal@example.com'.freeze

    def call
      validate_production_configuration

      {
        administrator_name: administrator_name || FALLBACK_ADMINISTRATOR_NAME,
        contact_email: contact_email || FALLBACK_CONTACT_EMAIL
      }
    end

    private

    def validate_production_configuration
      return unless Rails.env.production?

      missing_keys = []
      missing_keys << 'LEGAL_CONTACT_NAME' unless administrator_name
      missing_keys << 'LEGAL_CONTACT_EMAIL' unless contact_email

      return if missing_keys.empty?

      raise KeyError, "Missing required environment variables: #{missing_keys.join(', ')}"
    end

    def administrator_name
      ENV['LEGAL_CONTACT_NAME'].to_s.strip.presence
    end

    def contact_email
      ENV['LEGAL_CONTACT_EMAIL'].to_s.strip.presence
    end
  end
end
