module Bookmarks
  class ItemBuilder
    def initialize(bookmark:)
      @bookmark = bookmark
      @record = bookmark.bookmarkable
    end

    def call
      ensure_supported!
      payload_response
    end

    private

    attr_reader :bookmark, :record

    def ensure_supported!
      return if correct_type?

      raise ArgumentError, "Unsupported bookmarkable: #{record.class.name}"
    end

    def correct_type?
      record.is_a?(Topic) || record.is_a?(Post) || record.is_a?(LoungePost) || record.is_a?(LoungeReply)
    end

    def payload_response
      {
        type: bookmark.bookmarkable_type,
        id: record.id,
        title: title,
        excerpt: excerpt,
        url: url,
        bookmarked_at: bookmark.created_at
      }
    end

    def title
      case record
      when Topic
        record.title
      when Post
        "Post in #{record.topic.title}"
      when LoungePost
        "Lounge post by #{record.user.username}"
      when LoungeReply
        'Lounge reply'
      end
    end

    def excerpt
      return nil if record.is_a?(Topic)

      record.body.truncate(160)
    end

    def url
      case record
      when Topic
        "/topics/#{record.id}/posts"
      when Post
        Posts::TargetUrlBuilder.new(post: record).call
      when LoungePost
        LoungePosts::TargetUrlBuilder.new(record: record).call
      when LoungeReply
        LoungePosts::TargetUrlBuilder.new(record: record).call
      end
    end
  end
end
