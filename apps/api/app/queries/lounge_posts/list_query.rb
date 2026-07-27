module LoungePosts
  class ListQuery
    def initialize(before_id: nil, limit: 20)
      @before_id = before_id
      @limit = limit
    end

    def call
      build_relation
      apply_cursor_filter
      set_pagination_scope
      apply_limit

      query_result
    end

    private

    attr_reader :before_id, :limit, :records, :pagination_scope
    attr_accessor :relation

    def build_relation
      self.relation = LoungePost
        .includes(
          :reactions,
          { user: { avatar_attachment: :blob } },
          { poll: [ :poll_options, :poll_votes ] },
          images_attachments: :blob
        )
        .order(created_at: :desc, id: :desc)
    end

    def apply_cursor_filter
      return if before_id.blank?

      self.relation = relation.where('id < ?', before_id)
    end

    def set_pagination_scope
      @pagination_scope = relation
    end

    def apply_limit
      @records = pagination_scope.limit(limit)
    end

    def query_result
      {
        records: records,
        pagination_scope: pagination_scope
      }
    end
  end
end
