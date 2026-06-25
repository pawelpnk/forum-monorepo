module FilePackages
  class BuildArchiveJob
    include Sidekiq::Job

    def perform(file_package_id, encrypted_password = nil)
      file_package = FilePackage.includes(:user).find(file_package_id)
      password = password_for(encrypted_password)

      file_package.update!(status: FilePackage::PROCESSING_STATUS, failure_message: nil)
      ArchiveBuilderService.new(file_package: file_package, password: password).call
      file_package.update!(
        status: FilePackage::READY_STATUS,
        password_digest: BCrypt::Password.create(password),
        failure_message: nil
      )
      deliver_password_email(file_package, password)
    rescue ActiveRecord::RecordNotFound
      nil
    rescue StandardError => error
      mark_failed(file_package, error) if file_package
      Rails.logger.error("File package build failed: #{error.class}: #{error.message}")
    end

    private

    def password_for(encrypted_password)
      FilePackages::PasswordPayloadEncryptor.decrypt(encrypted_password).presence ||
        SecureRandom.urlsafe_base64(24)
    end

    def deliver_password_email(file_package, password)
      MailDelivery::DeliverEmailService.new(
        recipient_email: file_package.user.email,
        subject: "ZIP password for #{file_package.name}",
        body_text: email_body(file_package, password),
        kind: 'file_package_password',
        metadata: {
          file_package_id: file_package.id,
          download_token: file_package.download_token
        }
      ).call
    end

    def email_body(file_package, password)
      [
        "Package: #{file_package.name}",
        "Password: #{password}",
        "Download: #{download_url(file_package)}"
      ].join("\n")
    end

    def download_url(file_package)
      "#{Rails.application.config.x.public_api_url}/file_packages/#{file_package.download_token}/download"
    end

    def mark_failed(file_package, error)
      file_package.update!(
        status: FilePackage::FAILED_STATUS,
        failure_message: failure_message_for(error).truncate(500)
      )
    rescue StandardError
      nil
    end

    def failure_message_for(error)
      if error.respond_to?(:details) && error.details.present?
        return error.details.values.flatten.join(', ')
      end

      error.message.to_s
    end
  end
end
