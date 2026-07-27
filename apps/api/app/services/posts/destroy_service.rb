module Posts
  class DestroyService
    def initialize(user:, topic_id:, id:)
      @user = user
      @topic_id = topic_id
      @id = id
    end

    def call
      ensure_deletable!
      destroy_post
    end

    private

    attr_reader :user, :topic_id, :id

    def ensure_deletable!
      return if user.admin?

      raise ForbiddenError, 'You cannot delete this post'
    end

    def destroy_post
      Post.find_by!(id: id, topic_id: topic_id).destroy!
    end
  end
end
