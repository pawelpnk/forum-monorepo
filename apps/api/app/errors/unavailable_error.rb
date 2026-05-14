class UnavailableError < StandardError
  attr_reader :code, :details

  def initialize(message = 'Service temporarily unavailable', code: 'service_unavailable', details: {})
    @code = code
    @details = details
    super(message)
  end
end
