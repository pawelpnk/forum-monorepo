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

      options = serialization_options.merge(serialization_context)

      render_payload(
        {
          topic: serialize_as_hash(
            blueprint: TopicBlueprint,
            value: topic,
            options: options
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
      index_payload = ::Topics::IndexPayloadBuilder.new(
        category: category,
        current_user: current_user,
        params: params,
      ).call

      render_payload(
        {
          topics: serialize_as_hash(
            blueprint: TopicBlueprint,
            value: index_payload[:topics],
            options: serialization_options.merge(index_payload[:serialization_context])
          ),
          pagination: index_payload[:pagination]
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
