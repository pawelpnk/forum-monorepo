module Media
  class ImagePayloadBuilder
    include Rails.application.routes.url_helpers

    PATH_PREFIX = '/api'

    def initialize(attachments:)
      @attachments = normalize_attachments(attachments)
    end

    def call
      attachments.map do |attachment|
        payload_for(attachment)
      end
    end

    private

    attr_reader :attachments

    def normalize_attachments(attachments)
      return attachments.attachments if attachments.respond_to?(:attachments)

      Array(attachments)
    end

    def payload_for(attachment)
      {
        id: attachment.id,
        url: image_url(attachment),
        thumbnail_url: image_url(attachment),
        width: attachment.blob.metadata['width'],
        height: attachment.blob.metadata['height']
      }
    end

    def image_url(attachment)
      "#{PATH_PREFIX}#{rails_blob_path(attachment, only_path: true)}"
    end
  end
end
