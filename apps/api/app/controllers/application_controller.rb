class ApplicationController < ActionController::API
  include ErrorHandling

  private

  def render_json_created(hash)
    render json: hash, status: :created
  end

  def render_json(collection, blueprint)
    render json: blueprint.render(collection)
  end

  def render_json_from_hash(hash)
    render json: hash
  end
end
