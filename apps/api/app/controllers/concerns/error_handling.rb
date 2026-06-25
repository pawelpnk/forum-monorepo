module ErrorHandling
  extend ActiveSupport::Concern

  included do
    rescue_from ActionController::ParameterMissing, with: :render_bad_request
    rescue_from ActiveRecord::RecordNotFound, with: :render_not_found
    rescue_from ActiveRecord::RecordInvalid, with: :render_unprocessable_entity
    rescue_from ValidationError, with: :render_unprocessable_entity
    rescue_from UnauthorizedError, with: :render_unauthorized_error
    rescue_from ForbiddenError, with: :render_forbidden_error
    rescue_from ConflictError, with: :render_conflict_error
    rescue_from UnavailableError, with: :render_unavailable
  end

  private

  def error_schema(code:, message:, details:)
    { code: code, message: message, details: details }
  end

  def render_bad_request(exception)
    render json: {
      error: error_schema(
        code: 'bad_request',
        message: 'Something is wrong with your request',
        details: {}
      )
    }, status: :bad_request
  end

  def render_unauthorized(code: 'unauthorized', message: nil)
    error_message = message.presence || 'Unauthorized'

    render json: {
      error: error_schema(
        code: code,
        message: error_message,
        details: {}
      )
    }, status: :unauthorized
  end

  def render_unauthorized_error(exception)
    render json: {
      error: error_schema(
        code: exception.code,
        message: exception.message,
        details: exception.details
      )
    }, status: :unauthorized
  end

  def render_forbidden(code: 'forbidden', message: nil, details: {})
    error_message = message.presence || 'Forbidden'

    render json: {
      error: error_schema(
        code: code,
        message: error_message,
        details: details
      )
    }, status: :forbidden
  end

  def render_forbidden_error(exception)
    render_forbidden(
      code: exception.code,
      message: exception.message,
      details: exception.details
    )
  end

  def render_conflict_error(exception)
    render json: {
      error: error_schema(
        code: exception.code,
        message: exception.message,
        details: exception.details
      )
    }, status: :conflict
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

  def render_unprocessable_entity(exception)
    render json: {
      error: error_schema(
        code: 'validation_error',
        message: validation_error_message(exception),
        details: validation_error_details(exception)
      )
    }, status: :unprocessable_entity
  end

  def validation_error_message(exception)
    return 'Validation failed' if exception.respond_to?(:record)

    exception.message.presence || 'Validation failed'
  end

  def validation_error_details(exception)
    return exception.record.errors.to_hash(true) if exception.respond_to?(:record)

    exception.details
  end

  def render_unavailable(exception)
    render json: {
      error: error_schema(
        code: exception.code,
        message: exception.message,
        details: exception.details
      )
    }, status: :service_unavailable
  end
end
