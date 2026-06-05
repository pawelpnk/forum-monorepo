require 'uri'

module Media
  class PublicUrlOptionsBuilder
    def initialize(public_api_url:)
      @public_api_url = public_api_url
    end

    def call
      build_options
    end

    private

    attr_reader :public_api_url

    def build_options
      {
        protocol: "#{public_uri.scheme}://",
        host: public_uri.host
      }.tap do |options|
        options[:port] = public_uri.port unless default_port?
      end
    end

    def default_port?
      public_uri.port == public_uri.default_port
    end

    def public_uri
      @public_uri ||= URI.parse(public_api_url)
    end
  end
end
