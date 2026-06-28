module LoungePosts
  class ListQuery
    def initialize(before_id: nil, limit: 20)
      @before_id = before_id
      @limit = limit
    end

    def call
      scope.limit(limit)
    end

    def scope
      @scope ||= build_filtered_scope
    end

    private

    attr_reader :before_id, :limit

    def build_filtered_scope
      relation = base_scope
      relation = relation.where('id < ?', before_id) if before_id.present?
      relation
    end

    def base_scope
      LoungePost
        .includes(
          :reactions,
          { user: { avatar_attachment: :blob } },
          { poll: [:poll_options, :poll_votes] },
          images_attachments: :blob
        )
        .order(created_at: :desc, id: :desc)
    end
  end
end
