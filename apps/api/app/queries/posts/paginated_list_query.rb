module Posts
  class PaginatedListQuery
    DEFAULT_PER_PAGE = 20

    def initialize(topic_id:, page:, per_page:)
      @topic_id = topic_id
      @page = page
      @per_page = per_page
    end

    def call
      find_topic
      build_relation
      apply_pagination

      query_result
    end

    private

    attr_reader :topic_id, :page, :per_page, :topic, :records
    attr_accessor :relation

    def find_topic
      @topic = Topic.find(topic_id)
    end

    def build_relation
      self.relation = topic
                      .posts
                      .includes(
                        { user: { avatar_attachment: :blob } },
                        { poll: [ :poll_options, :poll_votes ] },
                        { images_attachments: :blob }
                      )
                      .order(:id)
    end

    def apply_pagination
      @records = relation.offset(offset).limit(per_page)
    end

    def query_result
      {
        topic: topic,
        records: records,
        pagination_scope: relation
      }
    end

    def offset
      (page - 1) * per_page
    end
  end
end
