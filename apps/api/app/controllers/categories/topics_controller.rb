module Categories
  class TopicsController < ApplicationController
    before_action :authenticate_user!, only: [ :create, :destroy ]
    before_action -> { enforce_posting_allowed!(UserRestriction::FORUM_AREA) }, only: :create

    def create
      topic = ::Topics::CreateService.new(
        category: category,
        user: current_user,
        title: topic_params[:title],
        body: topic_params[:body],
        poll_params: topic_params[:poll]
      ).call

      serialization_context = ::Topics::IndexSerializationContextBuilder.new(
          topics: [ topic ],
          current_user: current_user
        ).call

      render_payload(
        {
          topic: serialize_as_hash(
            blueprint: TopicBlueprint,
            value: topic,
            options: serialization_options.merge(serialization_context)
          )
        },
        status: :created
      )
    end

    def destroy
      ::Topics::DestroyService.new(
        category: category,
        user: current_user,
        id: params[:id]
      ).call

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
  end
end
