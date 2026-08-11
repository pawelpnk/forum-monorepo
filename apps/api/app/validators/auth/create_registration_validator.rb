module Auth
  class CreateRegistrationValidator
    EXAMPLE_EMAIL_DOMAIN = 'example.com'.freeze
    EMAIL_DOMAIN_ERROR_MESSAGE = 'must use the example.com domain'.freeze
    TERMS_ACCEPTANCE_ERROR_MESSAGE = 'must be accepted'.freeze

    def initialize(user_params:)
      @user_params = user_params.to_h.symbolize_keys
    end

    def call
      errors = validation_errors

      return if errors.empty?

      raise ValidationError.new('Registration is invalid', details: errors)
    end

    private

    attr_reader :user_params

    def validation_errors
      {}.tap do |errors|
        errors[:email] = [ EMAIL_DOMAIN_ERROR_MESSAGE ] unless example_email_domain?
        errors[:terms_accepted] = [ TERMS_ACCEPTANCE_ERROR_MESSAGE ] unless terms_accepted?
      end
    end

    def example_email_domain?
      normalized_email_parts.size == 2 &&
        normalized_email_parts.first.present? &&
        normalized_email_parts.last == EXAMPLE_EMAIL_DOMAIN
    end

    def normalized_email_parts
      @normalized_email_parts ||= user_params[:email].to_s.strip.downcase.split('@')
    end

    def terms_accepted?
      ActiveModel::Type::Boolean.new.cast(user_params[:terms_accepted]) == true
    end
  end
end
