module FilePackages
  class DownloadUrlBuilder
    def initialize(download_token:)
      @download_token = download_token
    end

    def call
      "#{public_api_url}#{api_prefix}/file_packages/#{download_token}/download"
    end

    private

    attr_reader :download_token

    def public_api_url
      Rails.configuration.x.public_api_url.to_s.delete_suffix('/')
    end

    def api_prefix
      Rails.env.production? ? '/api' : ''
    end
  end
end
