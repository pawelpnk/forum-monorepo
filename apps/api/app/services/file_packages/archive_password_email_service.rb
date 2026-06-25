module FilePackages
  class ArchivePasswordEmailService
    def initialize(file_package:, password:)
      @file_package = file_package
      @password = password
    end

    def call
      MailDelivery::DeliverEmailService.new(
        recipient_email: file_package.user.email,
        subject: subject,
        body_text: body_text,
        kind: 'file_package_password',
        metadata: metadata
      ).call
    end

    private

    attr_reader :file_package, :password

    def subject
      "ZIP password for #{file_package.name}"
    end

    def body_text
      [
        "Package: #{file_package.name}",
        "Password: #{password}",
        "Download: #{download_url}"
      ].join("\n")
    end

    def download_url
      "#{public_api_url}/file_packages/#{file_package.download_token}/download"
    end

    def public_api_url
      Rails.configuration.x.public_api_url.to_s.delete_suffix('/')
    end

    def metadata
      {
        file_package_id: file_package.id,
        download_token: file_package.download_token
      }
    end
  end
end
