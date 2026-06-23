module Categories
  class TopicsController < ApplicationController
    before_action :authenticate_user!, only: [ :create, :destroy ]
    before_action -> { enforce_posting_allowed!(UserRestriction::FORUM_AREA) }, only: :create

    def create
      return render_forbidden(message: 'Daily topic limit reached') unless current_user.can_create_topic_today?
      if Subscription.limit_reached?(current_user, 'Topic')
        return render_forbidden(
          message: 'Subscription limit reached. Unfollow something before creating a new thread.'
        )
      end

      topic = nil

      Topic.transaction do
        topic = category.topics.create!(
          title: topic_params[:title],
          user: current_user
        )

        post = topic.posts.create!(
          body: topic_params[:body],
          user: current_user
        )
        Polls::CreateForPollableService.new(
          pollable: post,
          poll_params: topic_params[:poll]
        ).call

        current_user.subscriptions.create!(
          subscribable: topic,
          last_seen_at: Time.current
        )
      end

      render_payload(
        { topic: serialize_as_hash(blueprint: TopicBlueprint, value: topic, options: topic_serialization_options(topic)) },
        status: :created
      )
    end

    def destroy
      topic = category.topics.find(params[:id])
      return render_forbidden(message: 'You cannot delete this topic') unless current_user.admin?

      topic.destroy!

      render_no_content
    end

    def index
      pagination_params = Pagination::Params.new(
        params: params,
        default_per_page: 20
      ).call
      query = ::Topics::PaginatedListQuery.new(
        category: category,
        page: pagination_params[:page],
        per_page: pagination_params[:per_page]
      )
      topics = query.call
      serialization_context = ::Topics::IndexSerializationContextBuilder.new(
        topics: topics,
        current_user: current_user
      ).call

      render_payload(
        {
          topics: serialize_as_hash(
            blueprint: TopicBlueprint,
            value: topics,
            options: serialization_options.merge(serialization_context)
          ),
          pagination: Pagination::MetadataBuilder.new(
            scope: query.scope,
            page: pagination_params[:page],
            per_page: pagination_params[:per_page]
          ).call
        }
      )
    end

    private

    def category
      @category ||= Category.find(params[:category_id] || params[:id])
    end

    def topic_params
      params.require(:topic).permit(:title, :body, poll: [ :question, :duration, { options: [] } ])
    end

    def serialization_options
      { current_user: current_user }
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
