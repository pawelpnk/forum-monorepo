class ApplicationController < ActionController::API
  private

  def render_json(collection, blueprint)
    render json: blueprint.render(collection)
  end
end
