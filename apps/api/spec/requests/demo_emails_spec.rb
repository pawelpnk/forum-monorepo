RSpec.describe 'Demo emails', type: :request do
  let(:user) { create(:user) }
  let(:admin) { create(:user, :admin) }
  let(:other_user) { create(:user) }
  let(:user_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
  let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }
  let(:own_email) { create(:demo_email, recipient_email: user.email, kind: 'email_2fa') }
  let(:other_email) { create(:demo_email, recipient_email: other_user.email, kind: 'security_notice') }

  describe 'GET /demo_emails' do
    subject(:perform_request) { get '/demo_emails', params: request_params, headers: headers }

    let(:headers) { user_headers }
    let(:request_params) { {} }

    it 'renders index response builder payload' do
      stub_index_response_builder

      get '/demo_emails', params: index_request_params, headers: user_headers

      expect_index_response_builder_with_filters
      expect(response_json).to eq('demo_emails' => [ { 'id' => 123 } ])
    end

    it 'lists only emails for current user' do
      own_email
      other_email

      perform_request

      expect(response).to have_http_status(:ok)
      expect(response_json['demo_emails'].pluck('id')).to eq([ own_email.id ])
    end

    context 'when requester is admin' do
      let(:headers) { admin_headers }

      it 'lists all demo emails' do
        own_email
        other_email

        perform_request

        expect(response_json['demo_emails'].pluck('id')).to include(own_email.id, other_email.id)
      end
    end

    context 'with admin recipient filter' do
      let(:headers) { admin_headers }
      let(:request_params) { { recipient_email: other_user.email } }

      it 'filters by recipient email' do
        own_email
        other_email

        perform_request

        expect(response_json['demo_emails'].pluck('id')).to eq([ other_email.id ])
      end
    end
  end

  describe 'GET /demo_emails/:id' do
    subject(:perform_request) { get "/demo_emails/#{demo_email.id}", headers: headers }

    let(:headers) { user_headers }
    let(:demo_email) { own_email }

    it 'renders show response builder payload' do
      payload = { demo_email: { id: own_email.id } }
      show_response_builder = instance_double(DemoEmails::ShowResponseBuilder, call: payload)

      allow(DemoEmails::ShowResponseBuilder).to receive(:new).and_return(show_response_builder)

      perform_request

      expect(DemoEmails::ShowResponseBuilder).to have_received(:new).with(user: user, id: own_email.id.to_s)
      expect(response_json).to eq('demo_email' => { 'id' => own_email.id })
    end

    it 'shows own demo email' do
      perform_request

      expect(response).to have_http_status(:ok)
      expect(response_json['demo_email']).to include(
        'id' => own_email.id,
        'recipient_email' => user.email,
        'kind' => 'email_2fa'
      )
    end

    context 'when reading another user email' do
      let(:demo_email) { other_email }

      it 'returns not found' do
        perform_request

        expect(response).to have_http_status(:not_found)
      end
    end

    context 'when requester is admin' do
      let(:headers) { admin_headers }
      let(:demo_email) { other_email }

      it 'shows any demo email' do
        perform_request

        expect(response).to have_http_status(:ok)
        expect(response_json['demo_email']).to include('id' => other_email.id)
      end
    end
  end

  describe 'POST /demo_emails/:id/read' do
    subject(:perform_request) { post "/demo_emails/#{demo_email.id}/read", headers: headers }

    let(:headers) { user_headers }
    let(:demo_email) { own_email }

    it 'renders read response service payload' do
      payload = { demo_email: { id: own_email.id } }
      read_response_service = instance_double(DemoEmails::ReadResponseService, call: payload)

      allow(DemoEmails::ReadResponseService).to receive(:new).and_return(read_response_service)

      perform_request

      expect(DemoEmails::ReadResponseService).to have_received(:new).with(user: user, id: own_email.id.to_s)
      expect(response_json).to eq('demo_email' => { 'id' => own_email.id })
    end

    it 'marks own email as read' do
      expect { perform_request }.to change { demo_email.reload.read_at }.from(nil)
      expect(response).to have_http_status(:ok)
    end

    context 'when reading another user email' do
      let(:demo_email) { other_email }

      it 'returns not found' do
        perform_request

        expect(response).to have_http_status(:not_found)
      end
    end
  end

  def index_request_params
    { recipient_email: user.email, kind: 'email_2fa', limit: 2 }
  end

  def stub_index_response_builder
    payload = { demo_emails: [ { id: 123 } ] }
    index_response_builder = instance_double(DemoEmails::IndexResponseBuilder, call: payload)

    allow(DemoEmails::IndexResponseBuilder).to receive(:new).and_return(index_response_builder)
  end

  def expect_index_response_builder_with_filters
    expect(DemoEmails::IndexResponseBuilder).to have_received(:new).with(
      user: user,
      recipient_email: user.email,
      kind: 'email_2fa',
      limit: '2'
    )
  end
end
