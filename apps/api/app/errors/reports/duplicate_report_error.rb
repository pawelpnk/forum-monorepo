module Reports
  class DuplicateReportError < ValidationError
    DEFAULT_DETAILS = {
      reporter_id: [ 'Reporter has already reported this content' ]
    }.freeze

    def initialize(record:)
      super(
        'You have already reported this content',
        details: details_for(record)
      )
    end

    private

    def details_for(record)
      details = record.errors.to_hash(true)
      return details if details.present?

      DEFAULT_DETAILS
    end
  end
end
