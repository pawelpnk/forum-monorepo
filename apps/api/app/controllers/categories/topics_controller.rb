module Categories
  class TopicsController < ApplicationController
    def index
      topics = Topic.where(category_id: params[:id]).order(:id)

      render_json(topics, TopicBlueprint)
    end
  end
end
