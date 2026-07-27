module Posts
  class UpdateService
    def initialize(user:, topic_id:, id:, attributes:)
      @user = user
      @topic_id = topic_id
      @id = id
      @attributes = attributes
    end

    def call
      ensure_editable!
      update_post

      post
    end

    private

    attr_reader :user, :topic_id, :id, :attributes

    def post
      @post ||= Post.find_by!(
        id: id,
        topic_id: topic_id
      )
    end

    def ensure_editable!
      return if post.editable_by?(user)

      raise ForbiddenError, 'You cannot edit this post'
    end

    def update_post
      post.update!(attributes)
    end
  end
end
