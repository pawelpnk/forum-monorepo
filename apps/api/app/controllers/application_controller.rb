class ApplicationController < ActionController::API
  include ErrorHandling

  private

  def render_json(collection, blueprint)
    render json: blueprint.render(collection)
  end
end
