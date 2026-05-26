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

    def reportable_url
      case reportable
      when Post
        Posts::TargetUrlBuilder.new(post: reportable).call
      when LoungePost
        "/lounge#lounge-post-#{reportable.id}"
      when LoungeReply
        "/lounge#lounge-reply-#{reportable.id}"
      end
    end

    def author_payload
      {
        id: reportable.user.id,
        username: reportable.user.username,
        role: reportable.user.role,
        avatar_url: Media::AvatarUrlBuilder.new(user: reportable.user).call
      }
    end
  end
end
