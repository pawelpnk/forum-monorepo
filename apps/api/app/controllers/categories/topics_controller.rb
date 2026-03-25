module Categories
  class TopicsController < ApplicationController
    def index
      category = Category.find(params[:id])
      topics = category.topics.order(:id)

      render_json(blueprint: TopicBlueprint, resource: topics)
    end
  end
end
