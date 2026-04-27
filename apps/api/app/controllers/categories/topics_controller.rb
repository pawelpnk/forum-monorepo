module Categories
  class TopicsController < ApplicationController
    before_action :authenticate_user!, only: :create

    def create
      topic = category.topics.new(topic_params.merge(user: current_user))

      topic.save!

      render_payload({ topic: serialize_as_hash(blueprint: TopicBlueprint, value: topic) }, status: :created)
    end

    def index
      topics = category.topics.order(:id)

      render_json(blueprint: TopicBlueprint, resource: topics)
    end

    private

    def category
      @category ||= Category.find(params[:id])
    end

    def topic_params
      params.require(:topic).permit(:title)
    end
  end
end
