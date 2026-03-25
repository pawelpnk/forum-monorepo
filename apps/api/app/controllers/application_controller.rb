class ApplicationController < ActionController::API
  include ErrorHandling
  include ApiResponses

  private

  def serialize_as_hash(blueprint:, value:)
    blueprint.render_as_hash(value) 
  end
end
