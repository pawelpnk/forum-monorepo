module FilePackages
  class PasswordPayloadEncryptor
    KEY_DERIVATION_SALT = 'file package password payload'.freeze

    def self.encrypt(password)
      return nil if password.blank?

      encryptor.encrypt_and_sign(password.to_s)
    end

    def self.decrypt(payload)
      return nil if payload.blank?

      encryptor.decrypt_and_verify(payload)
    end

    def self.encryptor
      @encryptor ||= ActiveSupport::MessageEncryptor.new(encryption_key)
    end

    def self.encryption_key
      @encryption_key ||= ActiveSupport::KeyGenerator
                          .new(Rails.application.secret_key_base)
                          .generate_key(
                            KEY_DERIVATION_SALT,
                            ActiveSupport::MessageEncryptor.key_len
                          )
    end

    private_class_method :encryptor, :encryption_key
  end
end
