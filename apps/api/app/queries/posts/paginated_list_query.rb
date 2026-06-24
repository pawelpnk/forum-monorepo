module Posts
  class PaginatedListQuery
    DEFAULT_PER_PAGE = 20

    def initialize(topic:, page:, per_page:)
      @topic = topic
      @page = page
      @per_page = per_page
    end

    def call
      scope.offset(offset).limit(per_page)
    end

    def scope
      topic.posts
           .includes(
             { user: { avatar_attachment: :blob } },
             { poll: [ :poll_options, :poll_votes ] },
             { images_attachments: :blob }
           )
           .order(:id)
    end

    private

    attr_reader :topic, :page, :per_page

    def offset
      (page - 1) * per_page
    end
  end
end
