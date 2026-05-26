module Admin
  module Reports
    class FindQuery
      def initialize(id:)
        @id = id
      end

      def call
        ContentReport.includes(:reporter, :reviewed_by, reportable: :user).find(id)
      end

      private

      attr_reader :id
    end
  end
end
