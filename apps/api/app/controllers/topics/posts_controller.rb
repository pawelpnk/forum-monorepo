module Topics
  class PostsController < ApplicationController
    def index
      topic = Topic.find(params[:id])
      posts = topic.posts.order(:id)

      render_json(posts, PostBlueprint)
    end
  end
end
