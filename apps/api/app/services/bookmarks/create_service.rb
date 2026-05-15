module Bookmarks
  class CreateService
    Result = Struct.new(:bookmark, :status, keyword_init: true)

    def initialize(user:, bookmarkable_type:, bookmarkable_id:)
      @user = user
      @bookmarkable_type = bookmarkable_type
      @bookmarkable_id = bookmarkable_id
    end

    def call
      bookmark = user.bookmarks.find_or_initialize_by(bookmarkable: bookmarkable)
      status = bookmark.new_record? ? :created : :ok

      raise ForbiddenError, 'Bookmark limit reached' if bookmark.new_record? && Bookmark.limit_reached?(user, bookmark.bookmarkable_type)

      bookmark.save!

      Result.new(bookmark: bookmark, status: status)
    end

    private

    attr_reader :user, :bookmarkable_type, :bookmarkable_id

    def bookmarkable
      @bookmarkable ||= Bookmark.find_bookmarkable!(bookmarkable_type, bookmarkable_id)
    end
  end
end
