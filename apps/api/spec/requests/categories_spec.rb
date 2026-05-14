RSpec.describe 'CategoriesController', type: :request do
  let(:member) { create(:user) }
  let(:admin) { create(:user, :admin) }
  let(:member_headers) do
    {
      'Authorization' =>
        "Bearer #{Auth::AccessTokenCreatorService.new(user: member).call}"
    }
  end
  let(:admin_headers) do
    {
      'Authorization' =>
        "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}"
    }
  end
  let(:category_params) { { category: { name: 'Announcements' } } }
  let(:blank_category_params) { { category: { name: '' } } }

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

  describe 'POST /categories' do
    it 'admin creates category' do
      expect do
        post '/categories', params: category_params, headers: admin_headers
      end.to change(Category, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response_json['category']).to include('id' => Category.last.id, 'name' => 'Announcements')
    end

    it 'member cannot create' do
      expect do
        post '/categories', params: category_params, headers: member_headers
      end.not_to change(Category, :count)

      expect_api_error(code: 'forbidden', status: :forbidden)
    end

    it 'guest cannot create' do
      expect do
        post '/categories', params: category_params
      end.not_to change(Category, :count)

      expect_api_error(code: 'unauthorized', status: :unauthorized)
    end

    it 'invalid create params return validation error' do
      expect do
        post '/categories', params: blank_category_params, headers: admin_headers
      end.not_to change(Category, :count)

      expect_api_error(code: 'validation_error', status: :unprocessable_entity)
      expect(response_json['error']['details']).to include('name')
    end
  end

  describe 'PATCH /categories/:id' do
    let(:category) { create(:category, name: 'Old name') }
    let(:updated_category_params) { { category: { name: 'New name' } } }

    it 'admin updates category' do
      patch "/categories/#{category.id}", params: updated_category_params, headers: admin_headers

      expect(response).to have_http_status(:ok)
      expect(response_json['category']).to include('id' => category.id, 'name' => 'New name')
      expect(category.reload.name).to eq('New name')
    end

    it 'member cannot update' do
      patch "/categories/#{category.id}", params: updated_category_params, headers: member_headers

      expect_api_error(code: 'forbidden', status: :forbidden)
      expect(category.reload.name).to eq('Old name')
    end

    it 'guest cannot update' do
      patch "/categories/#{category.id}", params: updated_category_params

      expect_api_error(code: 'unauthorized', status: :unauthorized)
      expect(category.reload.name).to eq('Old name')
    end

    it 'invalid update params return validation error' do
      patch "/categories/#{category.id}", params: blank_category_params, headers: admin_headers

      expect_api_error(code: 'validation_error', status: :unprocessable_entity)
      expect(response_json['error']['details']).to include('name')
      expect(category.reload.name).to eq('Old name')
    end
  end

  describe 'DELETE /categories/:id' do
    let(:category) { create(:category) }

    it 'admin deletes category' do
      category

      expect do
        delete "/categories/#{category.id}", headers: admin_headers
      end.to change(Category, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end

    it 'member cannot delete' do
      category

      expect do
        delete "/categories/#{category.id}", headers: member_headers
      end.not_to change(Category, :count)

      expect_api_error(code: 'forbidden', status: :forbidden)
    end

    it 'guest cannot delete' do
      category

      expect do
        delete "/categories/#{category.id}"
      end.not_to change(Category, :count)

      expect_api_error(code: 'unauthorized', status: :unauthorized)
    end
  end
end
