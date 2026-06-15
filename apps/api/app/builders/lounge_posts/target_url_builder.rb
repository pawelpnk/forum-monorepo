module LoungePosts
  class TargetUrlBuilder
    def initialize(record:)
      @record = record
    end

    def call
      case record
      when LoungePost
        lounge_post_url(record.id)
      when LoungeReply
        "#{lounge_post_url(record.lounge_post_id)}#lounge-reply-#{record.id}"
      else
        raise ArgumentError, "Unsupported lounge target: #{record.class.name}"
      end
    end

    private

    attr_reader :record

    def lounge_post_url(lounge_post_id)
      "/lounge/posts/#{lounge_post_id}"
    end
  end
end
