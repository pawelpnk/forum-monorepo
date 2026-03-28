class CategoriesController < ApplicationController
  def index
    categories = Category.order(:id)

    render_json(blueprint: CategoryBlueprint, resource: categories)
  end
end
