module Media
  class PublicUrlBuilder
    def initialize(path:)
      @path = path
    end

    def call
      return path if absolute_url?

      build_public_url
    end

    private

    attr_reader :path

    def absolute_url?
      uri = URI.parse(path.to_s)

      uri.absolute?
    rescue URI::InvalidURIError
      false
    end

    def build_public_url
      uri = URI.parse(public_api_url)
      uri.path = public_path
      uri.query = nil
      uri.fragment = nil
      uri.to_s
    end

    def public_path
      "#{base_path}#{storage_path}"
    end

    def base_path
      URI.parse(public_api_url).path.to_s.delete_suffix('/')
    end

    def storage_path
      "/#{path.to_s.delete_prefix('/')}"
    end

    def public_api_url
      Rails.application.config.x.public_api_url
    end
  end
end
