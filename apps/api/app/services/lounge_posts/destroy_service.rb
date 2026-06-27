module LoungePosts
  class DestroyService
    def initialize(current_user:, id:)
      @current_user = current_user
      @id = id
    end

    def call
      find_lounge_post
      authorize_destroy
      destroy_lounge_post
    end

    private

    attr_reader :current_user, :id, :lounge_post

    def find_lounge_post
      @lounge_post = LoungePost.find(id)
    end

    def authorize_destroy
      return if lounge_post.deletable_by?(current_user)

      raise ForbiddenError, 'You cannot delete this lounge post'
    end

    def destroy_lounge_post
      lounge_post.destroy!
    end
  end
end
