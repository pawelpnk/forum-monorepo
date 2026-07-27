module Bookmarks
  class DestroyService
    def initialize(user:, bookmarkable_type:, bookmarkable_id:)
      @user = user
      @bookmarkable_type = bookmarkable_type
      @bookmarkable_id = bookmarkable_id
    end

    def call
      find_bookmarkable
      find_bookmark
      destroy_bookmark!
    end

    private

    attr_reader :user, :bookmarkable_type, :bookmarkable_id, :bookmarkable, :bookmark

    def find_bookmarkable
      @bookmarkable = Bookmark.find_bookmarkable!(bookmarkable_type, bookmarkable_id)
    end

    def find_bookmark
      @bookmark = user.bookmarks.find_by(bookmarkable: bookmarkable)
    end

    def destroy_bookmark!
      bookmark&.destroy!
    end
  end
end
