module Topics
  class PostsController < ApplicationController
    before_action :authenticate_user!, only: [ :create, :update, :destroy ]
    before_action -> { enforce_posting_allowed!(UserRestriction::FORUM_AREA) }, only: [ :create, :update ]

    def create
      post = ::Posts::CreateService.new(
        user: current_user,
        topic_id: params[:topic_id],
        attributes: post_body_params,
        poll_params: poll_params,
        image_files: image_files
      ).call

      render_payload(
        { post: serialize_as_hash(blueprint: PostBlueprint, value: post, options: post_serialization_options(post)) },
        status: :created
      )
    end

    def update
      post = ::Posts::UpdateService.new(
        user: current_user,
        topic_id: params[:topic_id],
        id: params[:id],
        attributes: post_body_params
      ).call

      render_payload({ post: serialize_as_hash(blueprint: PostBlueprint, value: post, options: post_serialization_options(post)) })
    end

    def destroy
      ::Posts::DestroyService.new(
        user: current_user,
        topic_id: params[:topic_id],
        id: params[:id]
      ).call

      render_no_content
    end

    def index
      index_payload = ::Posts::IndexPayloadBuilder.new(
        topic_id: params[:topic_id],
        params: params
      ).call

      response_hash = {
        topic: serialize_as_hash(
          blueprint: TopicBlueprint,
          value: index_payload[:topic],
          options: topic_serialization_options(index_payload[:topic])
        ),
        posts: serialize_as_hash(
          blueprint: PostBlueprint,
          value: index_payload[:posts],
          options: posts_serialization_options(index_payload[:posts])
        ),
        pagination: index_payload[:pagination]
      }

      render_payload(response_hash)
    end

    private

    def post_body_params
      params.require(:post).permit(:body)
    end

    def poll_params
      params.require(:post).permit(poll: [ :question, :duration, { options: [] } ])[:poll]
    end

    def image_files
      params.require(:post).permit(images: [])[:images]
    end

    def post_serialization_options(post)
      posts_serialization_options([ post ])
    end

    def posts_serialization_options(posts)
      serialization_options.merge(
        ::Posts::IndexSerializationContextBuilder.new(
          posts: posts,
          current_user: current_user
        ).call
      )
    end

    def topic_serialization_options(topic)
      serialization_options.merge(
        ::Topics::IndexSerializationContextBuilder.new(
          topics: [ topic ],
          current_user: current_user
        ).call
      )
    end
  end
end
