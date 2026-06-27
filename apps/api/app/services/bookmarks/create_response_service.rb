module Bookmarks
  class CreateResponseService
    def initialize(user:, bookmarkable_type:, bookmarkable_id:)
      @user = user
      @bookmarkable_type = bookmarkable_type
      @bookmarkable_id = bookmarkable_id
    end

    def call
      find_bookmarkable
      find_bookmark
      set_status
      raise_forbidden_error! if new_record_and_limit_reached?
      bookmark_save!

      response
    end

    private

    attr_reader :user, :bookmarkable_type, :bookmarkable_id, :bookmarkable, :bookmark, :status

    def find_bookmarkable
      @bookmarkable = Bookmark.find_bookmarkable!(bookmarkable_type, bookmarkable_id)
    end

    def find_bookmark
      @bookmark = user.bookmarks.find_or_initialize_by(bookmarkable: bookmarkable)
    end

    def set_status
      @status = bookmark.new_record? ? :created : :ok
    end

    def raise_forbidden_error!
      raise ForbiddenError, 'Bookmark limit reached'
    end

    def new_record_and_limit_reached?
      bookmark.new_record? && Bookmark.limit_reached?(user, bookmark.bookmarkable_type)
    end

    def bookmark_save!
      bookmark.save!
    end

    def response
      {
        payload: {
          bookmark: Bookmarks::ItemBuilder.new(bookmark: bookmark).call
        },
        status: status
      }
    end
  end
end
