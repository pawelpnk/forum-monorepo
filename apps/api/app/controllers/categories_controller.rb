class CategoriesController < ApplicationController
  before_action :authenticate_user!, only: [ :create, :update, :destroy ]
  before_action :authorize_admin!, only: [ :create, :update, :destroy ]

  def index
    categories = Category.order(:id)

    render_json(blueprint: CategoryBlueprint, resource: categories)
  end

  def create
    category = Category.create!(category_params)

    render_payload(
      {
        category: serialize_as_hash(
          blueprint: CategoryBlueprint,
          value: category
        )
      },
      status: :created
    )
  end

  def update
    category.update!(category_params)

    render_payload(
      {
        category: serialize_as_hash(
          blueprint: CategoryBlueprint,
          value: category
        )
      }
    )
  end

  def destroy
    category.destroy!

    render_no_content
  end

  private

  def category
    @category ||= Category.find(params[:id])
  end

  def category_params
    params.require(:category).permit(:name)
  end

  def authorize_admin!
    return if current_user.admin?

    render_forbidden
  end
end
