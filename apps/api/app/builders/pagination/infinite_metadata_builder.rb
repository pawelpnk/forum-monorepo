module Pagination
  class InfiniteMetadataBuilder
    def initialize(scope:, records:)
      @scope = scope
      @records = records
    end

    def call
      find_last_record
      build_payload
    end

    private

    attr_reader :scope, :records, :last_record

    def find_last_record
      @last_record = records.last
    end

    def build_payload
      {
        next_cursor: last_record&.id,
        has_more: older_records?
      }
    end

    def older_records?
      return false unless last_record

      scope.where('id < ?', last_record.id).exists?
    end
  end
end
