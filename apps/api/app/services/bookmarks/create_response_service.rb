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
      validate_bookmark
      save_bookmark!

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

    def validate_bookmark
      Bookmarks::CreateValidator.new(
        user: user,
        bookmark: bookmark
      ).call
    end

    def save_bookmark!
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
