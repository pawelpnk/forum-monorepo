module Posts
  class PaginatedListQuery
    DEFAULT_PER_PAGE = 20

    def initialize(topic_id:, page:, per_page:)
      @topic_id = topic_id
      @page = page
      @per_page = per_page
    end

    def topic
      @topic ||= Topic.find(topic_id)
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

    attr_reader :topic_id, :page, :per_page

    def offset
      (page - 1) * per_page
    end
  end
end
