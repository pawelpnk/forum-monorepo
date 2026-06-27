module Topics
  class DestroyService
    def initialize(category:, user:, id:)
      @category = category
      @user = user
      @id = id
    end

    def call
      find_topic
      ensure_can_destroy!
      destroy_topic

      nil
    end

    private

    attr_reader :category, :user, :id, :topic

    def find_topic
      @topic = category.topics.find(id)
    end

    def ensure_can_destroy!
      return if user.admin?

      raise ForbiddenError, 'You cannot delete this topic'
    end

    def destroy_topic
      topic.destroy!
    end
  end
end
