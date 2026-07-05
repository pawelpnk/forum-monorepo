module Reports
  class CreateValidator
    def initialize(reporter:, reportable:)
      @reporter = reporter
      @reportable = reportable
    end

    def call
      return unless reportable.user_id == reporter.id

      raise ForbiddenError, 'You cannot report your own content'
    end

    private

    attr_reader :reporter, :reportable
  end
end
