class ForbiddenError < StandardError
  attr_reader :code, :details

  def initialize(message = 'Forbidden', code: 'forbidden', details: {})
    @code = code
    @details = details
    super(message)
  end
end
