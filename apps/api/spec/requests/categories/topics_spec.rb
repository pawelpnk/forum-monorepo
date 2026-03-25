RSpec.describe 'Categories::TopicsController', type: :request do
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
      expect(response_json.map { |t| t['category_id'] }.uniq).to eq([ category_frontend.id ])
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
end
