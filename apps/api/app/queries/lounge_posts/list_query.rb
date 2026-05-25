module LoungePosts
  class ListQuery
    def call
      LoungePost
        .includes(:user, :reactions, images_attachments: :blob)
        .order(created_at: :desc, id: :desc)
    end
  end
end
