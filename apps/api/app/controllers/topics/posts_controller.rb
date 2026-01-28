module Topics
  class PostsController < ApplicationController
    def index
      posts = Post.where(topic_id: params[:id]).order(:id)

      render_json(posts, PostBlueprint)
    end
  end
end
