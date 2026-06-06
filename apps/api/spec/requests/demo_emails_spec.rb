RSpec.describe 'Demo emails', type: :request do
  let(:user) { create(:user, email: 'member@example.com') }
  let(:admin) { create(:user, :admin, email: 'admin@example.com') }
  let(:other_user) { create(:user, email: 'other@example.com') }
  let(:user_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
  let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }
  let(:own_email) { create(:demo_email, recipient_email: user.email, kind: 'email_2fa') }
  let(:other_email) { create(:demo_email, recipient_email: other_user.email, kind: 'security_notice') }

  describe 'GET /demo_emails' do
    subject(:perform_request) { get '/demo_emails', params: request_params, headers: headers }

    let(:headers) { user_headers }
    let(:request_params) { {} }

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

        expect(response_json['demo_emails'].pluck('id')).to contain_exactly(own_email.id, other_email.id)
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
end
