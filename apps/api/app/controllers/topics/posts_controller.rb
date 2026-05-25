module Topics
  class PostsController < ApplicationController
    before_action :authenticate_user!, only: [ :create, :update, :destroy ]
    before_action -> { enforce_posting_allowed!(UserRestriction::FORUM_AREA) }, only: [ :create, :update ]

    def create
      post = topic.posts.new(post_params.merge(user: current_user))

      post.save!

      render_payload(
        { post: serialize_as_hash(blueprint: PostBlueprint, value: post, options: serialization_options) },
        status: :created
      )
    end

    def update
      post = topic.posts.find(params[:id])
      return render_forbidden(message: 'You cannot edit this post') unless post.editable_by?(current_user)

      post.update!(post_params)

      render_payload({ post: serialize_as_hash(blueprint: PostBlueprint, value: post, options: serialization_options) })
    end

    def destroy
      post = topic.posts.find(params[:id])
      return render_forbidden(message: 'You cannot delete this post') unless current_user.admin?

      post.destroy!

      render_no_content
    end

    def index
      posts = topic.posts.order(:id)

      response_hash = {
        topic: serialize_as_hash(blueprint: TopicBlueprint, value: topic, options: serialization_options),
        posts: serialize_as_hash(blueprint: PostBlueprint, value: posts, options: serialization_options)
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

    def serialization_options
      { current_user: current_user }
    end
  end
end
