RSpec.describe 'LegalContactsController', type: :request do
  describe 'GET /legal_contact' do
    let(:service_payload) do
      {
        administrator_name: 'Demo Administrator',
        contact_email: 'legal@example.com'
      }
    end
    let(:expected_response) do
      {
        'administrator_name' => 'Demo Administrator',
        'contact_email' => 'legal@example.com'
      }
    end
    let(:response_service) { instance_double(LegalContacts::ResponseService, call: service_payload) }

    before do
      allow(LegalContacts::ResponseService).to receive(:new).and_return(response_service)
    end

    it 'renders legal contact response service payload publicly' do
      get '/legal_contact'

      expect(response).to have_http_status(:ok)
      expect(response_json).to eq(expected_response)
    end

    it 'delegates response construction to the response service' do
      get '/legal_contact'

      expect(LegalContacts::ResponseService).to have_received(:new)
      expect(response_service).to have_received(:call)
    end
  end
end
