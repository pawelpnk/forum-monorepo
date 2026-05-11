module SearchableRecord
  extend ActiveSupport::Concern

  included do
    after_create_commit :enqueue_search_create
    after_update_commit :enqueue_search_update
    after_destroy_commit :enqueue_search_delete
  end

  def search_document_id
    Search::DocumentBuilder.document_id_for(self)
  end

  private

  def enqueue_search_create
    enqueue_search_index
  end

  def enqueue_search_update
    enqueue_search_index
  end

  def enqueue_search_index
    Search::IndexDocumentJob.perform_async(self.class.name, id)
  end

  def enqueue_search_delete
    Search::DeleteDocumentJob.perform_async(search_document_id)
  end
end
