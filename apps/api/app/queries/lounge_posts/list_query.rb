module LoungePosts
  class ListQuery
    def call
      LoungePost
        .includes(:user, :reactions)
        .order(created_at: :desc, id: :desc)
    end
  end
end
