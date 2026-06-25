class ConflictError < StandardError
  attr_reader :code, :details

  def initialize(message = 'Conflict', code: 'conflict', details: {})
    @code = code
    @details = details
    super(message)
  end
end
