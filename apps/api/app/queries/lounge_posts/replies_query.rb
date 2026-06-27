module LoungePosts
  class RepliesQuery
    def initialize(lounge_post_id:)
      @lounge_post_id = lounge_post_id
    end

    def call
      lounge_post
        .lounge_replies
        .includes(
          :reactions,
          { user: { avatar_attachment: :blob } },
          images_attachments: :blob
        )
        .reorder(created_at: :asc, id: :asc)
    end

    private

    attr_reader :lounge_post_id

    def lounge_post
      LoungePost.find(lounge_post_id)
    end
  end
end
