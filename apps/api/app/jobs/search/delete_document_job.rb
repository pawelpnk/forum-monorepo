module Search
  class DeleteDocumentJob
    include Sidekiq::Job

    def perform(document_id)
      Search::ElasticsearchAdapter.new.delete_document(document_id: document_id)
    end
  end
end
