require "rails_helper"

RSpec.describe 'StatusController', type: :request do
  it 'returns ok' do
    get '/status'
    expect(response).to have_http_status(:ok)
    expect(JSON.parse(response.body)).to eq({ 'ok' => true })
  end
end
