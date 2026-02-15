module Topics
  class PostsController < ApplicationController
    def index
      topic = Topic.find(params[:id])
      posts = topic.posts.order(:id)

      response_hash = {
        topic: TopicBlueprint.render_as_hash(topic),
        posts: PostBlueprint.render_as_hash(posts)
      }

      render json: response_hash
    end
  end
end
