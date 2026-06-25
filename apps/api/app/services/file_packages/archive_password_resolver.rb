module FilePackages
  class ArchivePasswordResolver
    def initialize(encrypted_password:)
      @encrypted_password = encrypted_password
    end

    def call
      decrypted_password.presence || SecureRandom.urlsafe_base64(24)
    end

    private

    attr_reader :encrypted_password

    def decrypted_password
      FilePackages::PasswordPayloadEncryptor.decrypt(encrypted_password)
    end
  end
end
