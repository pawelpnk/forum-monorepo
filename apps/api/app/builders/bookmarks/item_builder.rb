module Bookmarks
  class ItemBuilder
    def initialize(bookmark:)
      @bookmark = bookmark
      @record = bookmark.bookmarkable
    end

    def call
      validate_bookmarkable!
      payload
    end

    private

    attr_reader :bookmark, :record

    def validate_bookmarkable!
      SupportedBookmarkableValidator.new(record: record).call
    end

    def payload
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
      when LoungePost, LoungeReply
        LoungePosts::TargetUrlBuilder.new(record: record).call
      end
    end
  end
end
