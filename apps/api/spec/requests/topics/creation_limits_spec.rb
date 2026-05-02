RSpec.describe 'Topics::CreationLimitsController', type: :request do
  include ActiveSupport::Testing::TimeHelpers

  describe 'GET /topics/creation_limit' do
    let(:password) { 'password123' }
    let(:user) { create(:user, password: password, password_confirmation: password) }
    let(:admin) { create(:user, :admin, password: password, password_confirmation: password) }
    let(:category) { create(:category) }
    let(:current_time) { Time.zone.local(2026, 5, 2, 12, 0, 0) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }

    context 'when guest' do
      it 'gets 401 unauthorized' do
        get_creation_limit

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include(
          'code' => 'unauthorized',
          'message' => 'You need to sign in first'
        )
      end
    end

    context 'when regular authenticated user with 0 topics today' do
      around do |example|
        travel_to(current_time) { example.run }
      end

      it 'returns the full daily limit' do
        get_creation_limit(headers: auth_headers)

        expect(response).to have_http_status(:ok)
        expect(response_json).to eq({ 'limit' => 3, 'used' => 0, 'remaining' => 3, 'unlimited' => false })
      end
    end

    context 'when regular authenticated user with 2 topics today' do
      around do |example|
        travel_to(current_time) { example.run }
      end

      before do
        create_list(:topic, 2, user: user, category: category)
      end

      it 'returns used and remaining counts' do
        get_creation_limit(headers: auth_headers)

        expect(response_json).to include(
          'used' => 2,
          'remaining' => 1
        )
      end
    end

    context 'when regular authenticated user with 3 topics today' do
      around do |example|
        travel_to(current_time) { example.run }
      end

      before do
        create_list(:topic, 3, user: user, category: category)
      end

      it 'returns remaining 0' do
        get_creation_limit(headers: auth_headers)

        expect(response_json).to include(
          'used' => 3,
          'remaining' => 0
        )
      end
    end

    context 'when regular authenticated user created 3 topics yesterday' do
      around do |example|
        travel_to(current_time) { example.run }
      end

      before do
        create_list(:topic, 3, user: user, category: category, created_at: current_time.yesterday)
      end

      it 'does not count yesterday topics' do
        get_creation_limit(headers: auth_headers)

        expect(response_json).to include(
          'used' => 0,
          'remaining' => 3
        )
      end
    end

    context 'when admin' do
      around do |example|
        travel_to(current_time) { example.run }
      end

      before do
        create_list(:topic, 3, user: admin, category: category)
      end

      it 'returns unlimited usage payload' do
        get_creation_limit(headers: admin_headers)

        expect(response).to have_http_status(:ok)
        expect(response_json).to eq({ 'limit' => nil, 'used' => nil, 'remaining' => nil, 'unlimited' => true })
      end
    end
  end

  def get_creation_limit(headers: {})
    get '/topics/creation_limit', headers: headers
  end
end
