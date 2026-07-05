namespace :search do
  SEARCHABLE_RECORD_CLASS_NAMES = %w[
    User
    Topic
    Post
    LoungePost
    LoungeReply
  ].freeze

  enqueue_reindex_jobs = lambda do
    SEARCHABLE_RECORD_CLASS_NAMES.each do |record_class_name|
      record_class = record_class_name.constantize

      record_class.find_each do |record|
        Search::IndexDocumentJob.perform_async(record_class_name, record.id)
      end
    end
  end

  desc 'Ping Elasticsearch'
  task ping: :environment do
    url = Rails.application.config.elasticsearch_url

    if Search::ElasticsearchAdapter.new.ping
      puts "Elasticsearch reachable at #{url}"
    else
      abort "Elasticsearch did not respond successfully at #{url}"
    end
  rescue StandardError => e
    abort "Elasticsearch unreachable at #{url}: #{e.class} - #{e.message}"
  end

  desc 'Create Elasticsearch search index if missing'
  task create_index: :environment do
    created = Search::ElasticsearchAdapter.new.create_index_if_missing

    puts created ? "Created #{Search::IndexName::INDEX_NAME}" : "#{Search::IndexName::INDEX_NAME} already exists"
  end

  desc 'Delete Elasticsearch search index'
  task delete_index: :environment do
    deleted = Search::ElasticsearchAdapter.new.delete_index

    puts deleted ? "Deleted #{Search::IndexName::INDEX_NAME}" : "#{Search::IndexName::INDEX_NAME} did not exist"
  end

  desc 'Reset Elasticsearch search index'
  task reset: :environment do
    Search::ElasticsearchAdapter.new.delete_index
    Search::ElasticsearchAdapter.new.create_index_if_missing
    enqueue_reindex_jobs.call

    puts "Reset #{Search::IndexName::INDEX_NAME}"
  end

  desc 'Create search index and enqueue all searchable records for indexing'
  task reindex: :environment do
    Search::ElasticsearchAdapter.new.create_index_if_missing
    enqueue_reindex_jobs.call

    puts "Enqueued search reindex for #{Search::IndexName::INDEX_NAME}"
  end
end
