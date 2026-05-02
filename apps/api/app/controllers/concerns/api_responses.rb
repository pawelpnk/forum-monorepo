module ApiResponses
  def render_payload(payload, status: :ok)
    render json: payload, status: status
  end

  def render_json(blueprint:, resource:, status: :ok, options: {})
    render json: blueprint.render(resource, options), status: status
  end

  def render_no_content
    head :no_content
  end
end
