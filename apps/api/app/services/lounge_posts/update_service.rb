module LoungePosts
  class UpdateService
    def initialize(current_user:, id:, attributes:)
      @current_user = current_user
      @id = id
      @attributes = attributes
    end

    def call
      find_lounge_post
      authorize_update
      update_lounge_post

      lounge_post
    end

    private

    attr_reader :current_user, :id, :attributes, :lounge_post

    def find_lounge_post
      @lounge_post = LoungePost.find(id)
    end

    def authorize_update
      return if lounge_post.editable_by?(current_user)

      raise ForbiddenError, 'You cannot edit this lounge post'
    end

    def update_lounge_post
      lounge_post.update!(attributes)
    end
  end
end
