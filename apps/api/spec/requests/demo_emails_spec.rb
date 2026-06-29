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

    it 'queries and serializes demo emails with filters' do
      stub_list_query

      get '/demo_emails', params: index_request_params, headers: user_headers

      expect_list_query_with_filters
      expect(response_json['demo_emails']).to be_an(Array)
      expect(response_json['demo_emails'].pluck('id')).to eq([ own_email.id ])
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

    it 'queries and serializes demo email' do
      stub_find_query

      perform_request

      expect_find_query
      expect(response_json['demo_email']).to be_a(Hash)
      expect(response_json['demo_email']).to include('id' => own_email.id)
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

  def stub_list_query
    list_query = instance_double(DemoEmails::ListQuery, call: [ own_email ])

    allow(DemoEmails::ListQuery).to receive(:new).and_return(list_query)
  end

  def expect_list_query_with_filters
    expect(DemoEmails::ListQuery).to have_received(:new).with(
      user: user,
      recipient_email: user.email,
      kind: 'email_2fa',
      limit: '2'
    )
  end

  def stub_find_query
    find_query = instance_double(DemoEmails::FindQuery, call: own_email)

    allow(DemoEmails::FindQuery).to receive(:new).and_return(find_query)
  end

  def expect_find_query
    expect(DemoEmails::FindQuery).to have_received(:new).with(user: user, id: own_email.id.to_s)
  end
end
