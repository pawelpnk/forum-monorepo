class CategoriesController < ApplicationController
  before_action :authenticate_user!, only: [ :create, :update, :destroy ]
  before_action :authorize_admin!, only: [ :create, :update, :destroy ]

  def index
    categories = Category.order(:id)

    render_json(blueprint: CategoryBlueprint, resource: categories)
  end

  def create
    category = Categories::CreateService.new(attributes: category_params).call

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
    category = Categories::UpdateService.new(id: params[:id], attributes: category_params).call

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
    Categories::DestroyService.new(id: params[:id]).call

    render_no_content
  end

  private

  def category_params
    params.require(:category).permit(:name)
  end

  def authorize_admin!
    return if current_user.admin?

    render_forbidden
  end
end
