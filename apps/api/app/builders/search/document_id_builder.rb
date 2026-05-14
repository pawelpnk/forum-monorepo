module Search
  class DocumentIdBuilder
    def initialize(record)
      @record = record
    end

    def call
      case record
      when User
        "user:#{record.id}"
      when Topic
        "topic:#{record.id}"
      when Post
        "forum_post:#{record.id}"
      when LoungePost
        "lounge_post:#{record.id}"
      when LoungeReply
        "lounge_reply:#{record.id}"
      else
        raise ArgumentError, "Unsupported search record: #{record.class.name}"
      end
    end

    private

    attr_reader :record
  end
end
