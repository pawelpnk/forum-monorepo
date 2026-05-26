module Admin
  module Reports
    class ListQuery
      STATUSES = %w[pending reviewed all].freeze

      def initialize(status: nil)
        @status = STATUSES.include?(status.to_s) ? status.to_s : 'pending'
      end

      def call
        filtered_scope
      end

      private

      attr_reader :status

      def filtered_scope
        relation = base_scope
        return relation if status == 'all'

        relation.where(status: status)
      end

      def base_scope
        ContentReport
          .includes(:reporter, :reviewed_by, reportable: :user)
          .order(created_at: :desc, id: :desc)
      end
    end
  end
end
