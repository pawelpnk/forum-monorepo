module Topics
  class PostsController < ApplicationController
    before_action :authenticate_user!, only: [ :create, :update, :destroy ]
    before_action -> { enforce_posting_allowed!(UserRestriction::FORUM_AREA) }, only: [ :create, :update ]

    def create
      post = nil

      Post.transaction do
        post = topic.posts.create!(post_body_params.merge(user: current_user))
        Polls::CreateForPollableService.new(
          pollable: post,
          poll_params: poll_params
        ).call
        Media::AttachImagesService.new(record: post, files: image_files).call
      end

      render_payload(
        { post: serialize_as_hash(blueprint: PostBlueprint, value: post, options: post_serialization_options(post)) },
        status: :created
      )
    end

    def update
      post = topic.posts.find(params[:id])
      return render_forbidden(message: 'You cannot edit this post') unless post.editable_by?(current_user)

      post.update!(post_body_params)

      render_payload({ post: serialize_as_hash(blueprint: PostBlueprint, value: post, options: post_serialization_options(post)) })
    end

    def destroy
      post = topic.posts.find(params[:id])
      return render_forbidden(message: 'You cannot delete this post') unless current_user.admin?

      post.destroy!

      render_no_content
    end

    def index
      pagination_params = Pagination::Params.new(
        params: params,
        default_per_page: ::Posts::PaginatedListQuery::DEFAULT_PER_PAGE
      ).call
      query = ::Posts::PaginatedListQuery.new(
        topic: topic,
        page: pagination_params[:page],
        per_page: pagination_params[:per_page]
      )
      posts = query.call

      serialization_context = ::Posts::IndexSerializationContextBuilder.new(
        posts: posts,
        current_user: current_user
      ).call

      response_hash = {
        topic: serialize_as_hash(blueprint: TopicBlueprint, value: topic, options: topic_serialization_options(topic)),
        posts: serialize_as_hash(
          blueprint: PostBlueprint,
          value: posts,
          options: serialization_options.merge(serialization_context)
        ),
        pagination: Pagination::MetadataBuilder.new(
          scope: query.scope,
          page: pagination_params[:page],
          per_page: pagination_params[:per_page]
        ).call
      }

      render_payload(response_hash)
    end

    private

    def topic
      @topic ||= Topic.find(params[:topic_id])
    end

    def post_body_params
      params.require(:post).permit(:body)
    end

    def poll_params
      params.require(:post).permit(poll: [ :question, :duration, { options: [] } ])[:poll]
    end

    def image_files
      params.require(:post).permit(images: [])[:images]
    end

    def serialization_options
      { current_user: current_user }
    end

    def post_serialization_options(post)
      serialization_options.merge(
        ::Posts::IndexSerializationContextBuilder.new(
          posts: [ post ],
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
