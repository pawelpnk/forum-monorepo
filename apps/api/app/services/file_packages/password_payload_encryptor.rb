module FilePackages
  class PasswordPayloadEncryptor
    SALT = 'file package password payload'.freeze

    class << self
      def encrypt(password)
        return nil if password.blank?

        encryptor.encrypt_and_sign(password.to_s)
      end

      def decrypt(payload)
        return nil if payload.blank?

        encryptor.decrypt_and_verify(payload)
      end

      private

      def encryptor
        ActiveSupport::MessageEncryptor.new(encryption_key)
      end

      def encryption_key
        ActiveSupport::KeyGenerator
          .new(Rails.application.secret_key_base)
          .generate_key(SALT, ActiveSupport::MessageEncryptor.key_len)
      end
    end
  end
end
