module Bookmarks
  class CreateValidator
    def initialize(user:, bookmark:)
      @user = user
      @bookmark = bookmark
    end

    def call
      return unless bookmark.new_record?
      return unless Bookmark.limit_reached?(user, bookmark.bookmarkable_type)

      raise ForbiddenError, 'Bookmark limit reached'
    end

    private

    attr_reader :user, :bookmark
  end
end
