RSpec.describe 'Topics::PostsController', type: :request do
   describe 'POST /topics/:topic_id/posts' do
    let(:category) { create(:category, name: 'Backend') }
    let(:topic) { create(:topic, category: category, title: 'ActiveRecord') }

    it 'creates a post and returns 201' do # rubocop:disable RSpec/ExampleLength
      expect do
        post "/topics/#{topic.id}/posts", params: {
          post: {
            body: 'Hello from request spec'
          }
        }
      end.to change(Post, :count).by(1)

      expect(response).to have_http_status(:created)

      expect(response_json['post']).to include(
        'id' => Post.last.id,
        'topic_id' => topic.id,
        'body' => 'Hello from request spec'
      )

      expect(response_json['post']).to have_key('created_at')
    end

    it 'returns 422 when body is blank' do # rubocop:disable RSpec/ExampleLength
      expect do
        post "/topics/#{topic.id}/posts", params: {
          post: {
            body: ''
          }
        }
      end.not_to change(Post, :count)

      expect_api_error(code: 'validation_error', status: :unprocessable_entity)
    end

    it 'returns 404 when topic does not exist' do # rubocop:disable RSpec/ExampleLength
      expect do
        post '/topics/999999/posts', params: {
          post: {
            body: 'Hello'
          }
        }
      end.not_to change(Post, :count)

      expect_api_error(code: 'not_found', status: :not_found)
    end

    it 'returns 400 when post param is missing' do
      expect do
        post "/topics/#{topic.id}/posts", params: {}
      end.not_to change(Post, :count)

      expect_api_error(code: 'bad_request', status: :bad_request)
    end
  end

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

    it 'returns 200 and posts for the topic' do # rubocop:disable RSpec/ExampleLength
      get "/topics/#{topic_active_record.id}/posts"

      expect(response).to have_http_status(:ok)

      expect(response_json).to include('topic', 'posts')
      expect(response_json['topic']['id']).to eq(topic_active_record.id)
      expect(response_json['topic']['category_id']).to eq(topic_active_record.category_id)
      expect(response_json['posts']).to be_an(Array)
    end

    it 'returns 200 and an empty list when topic has no posts' do
      get "/topics/#{topic_tanstack_query.id}/posts"

      expect(response).to have_http_status(:ok)
      expect(response_json['posts']).to eq([])
    end

    it 'returns 404 when topic does not exist' do
      get '/topics/999999/posts'

      expect_api_error(code: 'not_found', status: :not_found)
    end
  end
end
