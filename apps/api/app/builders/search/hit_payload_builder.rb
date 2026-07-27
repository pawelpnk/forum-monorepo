module Search
  class HitPayloadBuilder
    EXCERPT_LENGTH = 160

    def initialize(hit:)
      @hit = hit
    end

    def call
      {
        type: value_from(source, :type),
        record_id: value_from(source, :record_id),
        title: value_from(source, :title),
        excerpt: excerpt,
        url: value_from(source, :url),
        created_at: value_from(source, :created_at)
      }
    end

    private

    attr_reader :hit

    def source
      @source ||= hit['_source'] || hit[:_source] || {}
    end

    def excerpt
      body = value_from(source, :body)

      body.present? ? body.truncate(EXCERPT_LENGTH) : nil
    end

    def value_from(source, key)
      source[key.to_s] || source[key]
    end
  end
end
