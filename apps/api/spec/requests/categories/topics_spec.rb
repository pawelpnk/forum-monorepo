RSpec.describe 'Categories::TopicsController', type: :request do
  describe 'POST /categories/:id/topics' do
    let(:category) { create(:category, name: 'Backend') }
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:topic_params) { { topic: { title: 'ActiveRecord' } } }

    context 'when guest' do
      it 'cannot create topic and returns 401' do
        expect { create_topic }.not_to change(Topic, :count)

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'unauthorized', 'message' => 'You need to sign in first')
      end
    end

    context 'when authenticated' do
      it 'creates a topic' do
        expect { create_topic(headers: auth_headers) }.to change(Topic, :count).by(1)
      end

      it 'returns 201 with the created topic payload' do
        create_topic(headers: auth_headers)

        expect(response).to have_http_status(:created)
        expect(response_json['topic']).to include(
          'id' => Topic.last.id,
          'title' => 'ActiveRecord',
          'category_id' => category.id
        )
      end

      it 'assigns the created topic to current_user' do
        create_topic(headers: auth_headers)

        expect(Topic.last.user).to eq(user)
      end

      it 'ignores user_id from params if sent' do
        create_topic(params: { topic: { title: 'ActiveRecord', user_id: other_user.id } }, headers: auth_headers)

        expect(Topic.last.user).to eq(user)
      end
    end

    context 'when title is blank' do
      it 'returns 422' do
        expect { create_topic(params: { topic: { title: '' } }, headers: auth_headers) }.not_to change(Topic, :count)

        expect_api_error(code: 'validation_error', status: :unprocessable_entity)
      end
    end

    context 'when topic param is missing' do
      it 'returns 400' do
        expect { create_topic(params: {}, headers: auth_headers) }.not_to change(Topic, :count)

        expect_api_error(code: 'bad_request', status: :bad_request)
      end
    end

    context 'when category does not exist' do
      it 'returns 404' do
        expect do
          post '/categories/999999/topics', params: topic_params, headers: auth_headers
        end.not_to change(Topic, :count)

        expect_api_error(code: 'not_found', status: :not_found)
      end
    end
  end

  describe 'GET /categories/:id/topics' do
    let(:category_frontend) { create(:category, name: 'Frontend') }
    let(:category_backend) { create(:category, name: 'Backend') }
    let(:category) { create(:category, name: 'DevOps') }

    before do
      create(:topic, category: category_frontend, title: 'React Query')
      create(:topic, category: category_frontend, title: 'Vite')
      create(:topic, category: category_backend, title: 'Rails')
    end

    it 'returns 200 and topics for the category' do
      get "/categories/#{category_frontend.id}/topics"

      expect(response).to have_http_status(:ok)
      expect(response_json).to be_an(Array)
      expect(response_json.map { |topic| topic['category_id'] }.uniq).to eq([ category_frontend.id ])
      expect(response_json.first).to include('id', 'title', 'category_id')
    end

    it 'returns 200 and an empty list when category has no topics' do
      get "/categories/#{category.id}/topics"

      expect(response).to have_http_status(:ok)
      expect(response_json).to eq([])
    end

    it 'returns 404 when category does not exist' do
      get '/categories/999999/topics'

      expect_api_error(code: 'not_found', status: :not_found)
    end
  end

  def create_topic(params: topic_params, headers: {})
    post "/categories/#{category.id}/topics", params: params, headers: headers
  end
end
