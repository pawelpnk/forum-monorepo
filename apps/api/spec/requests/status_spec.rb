RSpec.describe 'StatusController', type: :request do
  it 'returns ok' do
    get '/status'
    expect(response).to have_http_status(:ok)
    expect(response_json).to eq({ 'ok' => true })
  end
end
