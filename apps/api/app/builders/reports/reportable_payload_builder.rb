module Reports
  class ReportablePayloadBuilder
    def initialize(report:)
      @report = report
    end

    def call
      find_reportable
      build_payload
    end

    private

    attr_reader :report, :reportable

    def find_reportable
      @reportable = report.reportable
    end

    def build_payload
      return deleted_payload if reportable.blank? || reportable.destroyed?

      {
        type: report.reportable_type,
        id: report.reportable_id,
        body: reportable.body,
        excerpt: reportable.body.truncate(160),
        url: reportable_url,
        deleted: false,
        author: author_payload
      }
    end

    def deleted_payload
      return snapshot_payload if report.reportable_snapshot.present?

      {
        type: report.reportable_type,
        id: report.reportable_id,
        body: nil,
        excerpt: 'Deleted content',
        url: nil,
        deleted: true,
        author: nil
      }
    end

    def snapshot_payload
      snapshot = report.reportable_snapshot
      body = snapshot['body']

      {
        type: snapshot['type'] || report.reportable_type,
        id: snapshot['id'] || report.reportable_id,
        body: body,
        excerpt: body.to_s.truncate(160),
        url: nil,
        deleted: true,
        author: snapshot['author']
      }
    end

    def reportable_url
      case reportable
      when Post
        Posts::TargetUrlBuilder.new(post: reportable).call
      when LoungePost
        LoungePosts::TargetUrlBuilder.new(record: reportable).call
      when LoungeReply
        LoungePosts::TargetUrlBuilder.new(record: reportable).call
      end
    end

    def author_payload
      Users::IdentityPayloadBuilder.new(user: reportable.user, include_avatar: false).call
    end
  end
end
