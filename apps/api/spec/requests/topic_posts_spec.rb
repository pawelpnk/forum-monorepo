RSpec.describe 'Topics::PostsController', type: :request do
  describe 'GET /topics/:id/posts' do
    let(:category_backend) { create(:category, name: 'Backend') }
    let(:topic_active_record) { create(:topic, category: category_backend, title: 'ActiveRecord') }
    let(:topic_blueprinter) { create(:topic, category: category_backend, title: 'Blueprinter') }

    let(:category_frontend) { create(:category, name: 'Frontend') }
    let(:topic_tanstack_query) { create(:topic, category: category_frontend, title: 'TanStack Query') }

    before do
      create(:post, topic: topic_active_record, body: 'First')
      create(:post, topic: topic_active_record, body: 'Second')
      create(:post, topic: topic_blueprinter, body: 'Other')
    end

    it 'returns 200 and posts for the topic' do
      get "/topics/#{topic_active_record.id}/posts"

      expect(response).to have_http_status(:ok)

      expect(response_json).to be_an(Array)
      expect(response_json.map { |p| p['topic_id'] }.uniq).to eq([ topic_active_record.id ])
      expect(response_json.first).to include('id', 'body', 'topic_id')
    end

    it 'returns 200 and an empty list when topic has no posts' do
      get "/topics/#{topic_tanstack_query.id}/posts"

      expect(response).to have_http_status(:ok)
      expect(response_json).to eq([])
    end

    it 'returns 404 when topic does not exist' do
      get '/topics/999999/posts'

      expect_api_error(code: 'not_found', status: :not_found)
    end
  end
end
