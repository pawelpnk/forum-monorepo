require 'rake'

RSpec.describe 'search rake tasks', type: :task do
  let(:search_client) do
    instance_double(
      Search::ElasticsearchAdapter,
      create_index_if_missing: true,
      delete_index: true
    )
  end
  let(:user) { create(:user) }
  let(:topic) { create(:topic) }
  let(:post_record) { create(:post) }
  let(:lounge_post) { create(:lounge_post) }
  let(:lounge_reply) { create(:lounge_reply) }
  let(:expected_index_jobs) do
    [
      [ 'User', user.id ],
      [ 'Topic', topic.id ],
      [ 'Post', post_record.id ],
      [ 'LoungePost', lounge_post.id ],
      [ 'LoungeReply', lounge_reply.id ]
    ]
  end

  before do
    Rails.application.load_tasks unless Rake::Task.task_defined?('search:reset')
    allow($stdout).to receive(:puts)
    allow(Search::ElasticsearchAdapter).to receive(:new).and_return(search_client)
    Sidekiq::Worker.clear_all
    %w[search:create_index search:delete_index search:reindex search:reset].each do |task_name|
      Rake::Task[task_name].reenable
    end
  end

  it 'creates the search index' do
    Rake::Task['search:create_index'].invoke

    expect(search_client).to have_received(:create_index_if_missing)
  end

  it 'deletes the search index' do
    Rake::Task['search:delete_index'].invoke

    expect(search_client).to have_received(:delete_index)
  end

  it 'reindex creates the index and enqueues searchable records' do
    expected_jobs = expected_index_jobs
    Sidekiq::Worker.clear_all

    Rake::Task['search:reindex'].invoke

    job_args = Search::IndexDocumentJob.jobs.map { |job| job['args'] }

    expect(search_client).to have_received(:create_index_if_missing)
    expect(job_args).to include(*expected_jobs)
  end

  it 'reset deletes, creates, and enqueues searchable records' do
    expected_jobs = expected_index_jobs
    Sidekiq::Worker.clear_all

    Rake::Task['search:reset'].invoke

    job_args = Search::IndexDocumentJob.jobs.map { |job| job['args'] }

    expect(search_client).to have_received(:delete_index)
    expect(search_client).to have_received(:create_index_if_missing)
    expect(job_args).to include(*expected_jobs)
  end
end
