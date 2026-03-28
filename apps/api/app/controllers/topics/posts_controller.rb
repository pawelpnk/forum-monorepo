module Topics
  class PostsController < ApplicationController
    def create
      post = topic.posts.new(post_params)

      post.save!

      render_payload({ post: serialize_as_hash(blueprint: PostBlueprint, value: post) }, status: :created)
    end

    def index
      posts = topic.posts.order(:id)

      response_hash = {
        topic: serialize_as_hash(blueprint: TopicBlueprint, value: topic),
        posts: serialize_as_hash(blueprint: PostBlueprint, value: posts)
      }

      render_payload(response_hash)
    end

    private

    def topic
      @topic ||= Topic.find(params[:topic_id])
    end

    def post_params
      params.require(:post).permit(:body)
    end
  end
end
