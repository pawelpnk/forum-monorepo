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
    it 'calls create service and renders serialized category with created status' do
      category = create(:category, name: 'Announcements')
      stub_create_service(category)

      post '/categories', params: category_params, headers: admin_headers

      expect_create_service_with('Announcements')
      expect(response).to have_http_status(:created)
      expect(response_json['category']).to include('id' => category.id, 'name' => 'Announcements')
    end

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

    it 'calls update service and renders serialized category' do
      category.name = 'New name'
      stub_update_service(category)

      patch "/categories/#{category.id}", params: updated_category_params, headers: admin_headers

      expect_update_service_with(category.id, 'New name')
      expect(response).to have_http_status(:ok)
      expect(response_json['category']).to include('id' => category.id, 'name' => 'New name')
    end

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

    it 'calls destroy service and renders no content' do
      destroy_service = instance_double(Categories::DestroyService, call: nil)

      allow(Categories::DestroyService).to receive(:new).and_return(destroy_service)

      delete "/categories/#{category.id}", headers: admin_headers

      expect(Categories::DestroyService).to have_received(:new).with(id: category.id.to_s)
      expect(response).to have_http_status(:no_content)
    end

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

  def permitted_category_attributes(name)
    satisfy do |attributes|
      attributes.permitted? && attributes.to_h == { 'name' => name }
    end
  end

  def stub_create_service(category)
    create_service = instance_double(Categories::CreateService, call: category)

    allow(Categories::CreateService).to receive(:new).and_return(create_service)
  end

  def stub_update_service(category)
    update_service = instance_double(Categories::UpdateService, call: category)

    allow(Categories::UpdateService).to receive(:new).and_return(update_service)
  end

  def expect_create_service_with(name)
    expect(Categories::CreateService).to have_received(:new).with(
      attributes: permitted_category_attributes(name)
    )
  end

  def expect_update_service_with(id, name)
    expect(Categories::UpdateService).to have_received(:new).with(
      id: id.to_s,
      attributes: permitted_category_attributes(name)
    )
  end
end
