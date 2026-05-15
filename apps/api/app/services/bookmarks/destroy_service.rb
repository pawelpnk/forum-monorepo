module Bookmarks
  class DestroyService
    def initialize(user:, bookmarkable_type:, bookmarkable_id:)
      @user = user
      @bookmarkable_type = bookmarkable_type
      @bookmarkable_id = bookmarkable_id
    end

    def call
      user.bookmarks.find_by(bookmarkable: bookmarkable)&.destroy!
    end

    private

    attr_reader :user, :bookmarkable_type, :bookmarkable_id

    def bookmarkable
      @bookmarkable ||= Bookmark.find_bookmarkable!(bookmarkable_type, bookmarkable_id)
    end
  end
end
