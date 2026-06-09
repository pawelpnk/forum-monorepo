module Bookmarks
  class ListQuery
    def initialize(user:)
      @user = user
    end

    def call
      bookmarks = user.bookmarks
                      .includes(:bookmarkable)
                      .order(created_at: :desc)
                      .to_a

      ActiveRecord::Associations::Preloader.new(
        records: bookmarkables_of_type(bookmarks, Post),
        associations: :topic
      ).call

      ActiveRecord::Associations::Preloader.new(
        records: bookmarkables_of_type(bookmarks, LoungePost),
        associations: :user
      ).call

      bookmarks
    end

    private

    attr_reader :user

    def bookmarkables_of_type(bookmarks, type)
      bookmarks
        .map(&:bookmarkable)
        .select { |record| record.is_a?(type) }
    end
  end
end
