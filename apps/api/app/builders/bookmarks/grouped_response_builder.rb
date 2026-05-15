module Bookmarks
  class GroupedResponseBuilder
    def initialize(bookmarks:)
      @bookmarks = bookmarks
    end

    def call
      {
        topics: items_for('Topic'),
        posts: items_for('Post'),
        lounge_posts: items_for('LoungePost'),
        lounge_replies: items_for('LoungeReply')
      }
    end

    private

    attr_reader :bookmarks

    def items_for(type)
      bookmarks.select { |bookmark| bookmark.bookmarkable_type == type }.map do |bookmark|
        Bookmarks::ItemBuilder.new(bookmark: bookmark).call
      end
    end
  end
end
