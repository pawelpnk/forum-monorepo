module Topics
  class PostsController < ApplicationController
    def create
      topic = Topic.find(params[:topic_id])
      post = topic.posts.new(post_params)

      post.save!

      render_json_created({ post: PostBlueprint.render_as_hash(post) })
    end

    def index
      topic = Topic.find(params[:topic_id])
      posts = topic.posts.order(:id)

      response_hash = {
        topic: TopicBlueprint.render_as_hash(topic),
        posts: PostBlueprint.render_as_hash(posts)
      }

      render_json_from_hash(response_hash)
    end

    private

    def post_params
      params.require(:post).permit(:body)
    end
  end
end
