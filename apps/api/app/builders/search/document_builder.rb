module Search
  class DocumentBuilder
    def self.document_id_for(record)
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

    def initialize(record)
      @record = record
    end

    def call
      case record
      when User
        user_document
      when Topic
        topic_document
      when Post
        post_document
      when LoungePost
        lounge_post_document
      when LoungeReply
        lounge_reply_document
      else
        raise ArgumentError, "Unsupported search record: #{record.class.name}"
      end
    end

    private

    attr_reader :record

    def base_document(type:, title:, body:, author_username:, url:)
      {
        type: type,
        record_id: record.id,
        document_id: self.class.document_id_for(record),
        title: title,
        body: body,
        author_username: author_username,
        url: url,
        created_at: record.created_at
      }
    end

    def user_document
      base_document(
        type: 'user',
        title: record.username,
        body: '',
        author_username: record.username,
        url: "/users/#{record.username}"
      )
    end

    def topic_document
      base_document(
        type: 'topic',
        title: record.title,
        body: '',
        author_username: record.user&.username,
        url: "/topics/#{record.id}/posts"
      )
    end

    def post_document
      base_document(
        type: 'forum_post',
        title: "Post in #{record.topic.title}",
        body: record.body,
        author_username: record.user.username,
        url: "/topics/#{record.topic_id}/posts#post-#{record.id}"
      )
    end

    def lounge_post_document
      base_document(
        type: 'lounge_post',
        title: "Lounge post by #{record.user.username}",
        body: record.body,
        author_username: record.user.username,
        url: "/lounge#lounge-post-#{record.id}"
      )
    end

    def lounge_reply_document
      base_document(
        type: 'lounge_reply',
        title: 'Reply in lounge post',
        body: record.body,
        author_username: record.user.username,
        url: "/lounge#lounge-reply-#{record.id}"
      )
    end
  end
end
