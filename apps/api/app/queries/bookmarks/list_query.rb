module Bookmarks
  class ListQuery
    def initialize(user:)
      @user = user
    end

    def call
      user.bookmarks
          .includes(:bookmarkable)
          .order(created_at: :desc)
    end

    private

    attr_reader :user
  end
end
