class UnauthorizedError < StandardError
  attr_reader :code, :details

  def initialize(message = 'Unauthorized', code: 'unauthorized', details: {})
    @code = code
    @details = details
    super(message)
  end
end
