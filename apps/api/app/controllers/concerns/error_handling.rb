module ErrorHandling
  extend ActiveSupport::Concern

  included do
    rescue_from ActiveRecord::RecordNotFound, with: :render_not_found
  end

  private

  def error_schema(code:, message:, details:)
    {
      code: code,
      message: message,
      details: details
    }
  end

  def render_not_found(exception)
    model = exception.respond_to?(:model) && exception.model.present? ? exception.model : 'Resource'

    code = 'not_found'
    message = "#{model} not found"
    details = {}

    render json: {
      error: error_schema(code: code, message:  message, details: details)
    }, status: :not_found
  end
end
