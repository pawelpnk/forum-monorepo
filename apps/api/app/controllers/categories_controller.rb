class CategoriesController < ApplicationController
  def index
    categories = Category.order(:id)

    render_json(categories, CategoryBlueprint)
  end
end
