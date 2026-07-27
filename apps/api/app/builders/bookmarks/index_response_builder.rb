module Bookmarks
  class IndexResponseBuilder
    def initialize(user:)
      @user = user
    end

    def call
      bookmarks = Bookmarks::ListQuery.new(user: user).call

      {
        topics: items_for(bookmarks, 'Topic'),
        posts: items_for(bookmarks, 'Post'),
        lounge_posts: items_for(bookmarks, 'LoungePost'),
        lounge_replies: items_for(bookmarks, 'LoungeReply')
      }
    end

    private

    attr_reader :user

    def items_for(bookmarks, type)
      bookmarks.select { |bookmark| bookmark.bookmarkable_type == type }.map do |bookmark|
        Bookmarks::ItemBuilder.new(bookmark: bookmark).call
      end
    end
  end
end
