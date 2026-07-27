module Search
  class IndexDocumentJob
    include Sidekiq::Job

    def perform(record_class_name, record_id)
      record = record_class_name.constantize.find_by(id: record_id)
      return unless record

      document = Search::DocumentBuilder.new(record).call

      Search::ElasticsearchAdapter.new.index_document(
        document_id: document[:document_id],
        body: document
      )
    end
  end
end
