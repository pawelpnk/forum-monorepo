module Admin
  module Reports
    class ListQuery
      STATUSES = %w[pending reviewed all].freeze

      def initialize(status: nil)
        @status = STATUSES.include?(status.to_s) ? status.to_s : 'pending'
      end

      def call
        return base_scope if status == 'all'

        base_scope.where(status: status)
      end

      private

      attr_reader :status

      def base_scope
        @base_scope ||= ContentReport
                          .includes(:reporter, :reviewed_by, reportable: :user)
                          .order(created_at: :desc, id: :desc)
      end
    end
  end
end
