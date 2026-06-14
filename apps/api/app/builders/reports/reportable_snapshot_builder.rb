module Reports
  class ReportableSnapshotBuilder
    def initialize(reportable:)
      @reportable = reportable
    end

    def call
      {
        type: reportable.class.name,
        id: reportable.id,
        body: reportable.body,
        created_at: reportable.created_at&.iso8601,
        author: author_payload
      }
    end

    private

    attr_reader :reportable

    def author_payload
      Users::IdentityPayloadBuilder.new(user: reportable.user).call
    end
  end
end
