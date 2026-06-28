module Bookmarks
  class ListQuery
    def initialize(user:)
      @user = user
    end

    def call
      load_bookmarks
      preload_post_topics
      preload_lounge_post_users

      bookmarks
    end

    private

    attr_reader :user, :bookmarks

    def load_bookmarks
      @bookmarks = user
                   .bookmarks
                   .includes(:bookmarkable)
                   .order(created_at: :desc, id: :desc)
                   .to_a
    end

    def preload_post_topics
      preload_association(bookmarkables_of_type(Post), :topic)
    end

    def preload_lounge_post_users
      preload_association(bookmarkables_of_type(LoungePost), :user)
    end

    def preload_association(records, association)
      return if records.empty?

      ActiveRecord::Associations::Preloader.new(
        records: records,
        associations: association
      ).call
    end

    def bookmarkables_of_type(type)
      bookmarks
        .map(&:bookmarkable)
        .select { |record| record.is_a?(type) }
    end
  end
end
