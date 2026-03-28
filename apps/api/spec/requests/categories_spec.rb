RSpec.describe 'CategoriesController', type: :request do
  describe 'GET /categories' do
    let(:category_frontend) { create(:category, name: 'Frontend') }
    let(:category_backend) { create(:category, name: 'Backend') }

    before do
      category_frontend
      category_backend
    end

    it 'returns 200 and a list of categories' do
      get '/categories'

      expect(response).to have_http_status(:ok)

      expect(response_json).to be_an(Array)
      expect(response_json.size).to be >= 2

      expect(response_json.first).to include('id', 'name')
    end
  end
end
