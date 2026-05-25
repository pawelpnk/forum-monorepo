RSpec.describe 'Admin user restrictions', type: :request do
  let(:admin) { create(:user, :admin) }
  let(:member) { create(:user) }
  let(:target_user) { create(:user) }
  let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }
  let(:member_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: member).call}" } }

  describe 'GET /admin/users' do
    subject(:perform_request) { get '/admin/users', headers: headers }

    let(:headers) { admin_headers }

    context 'when requester is admin' do
      it 'lists users' do
        target_user

        perform_request

        expect(response).to have_http_status(:ok)
        expect(response_json['users'].pluck('id')).to include(target_user.id)
      end
    end

    context 'when requester is a member' do
      let(:headers) { member_headers }

      it 'returns forbidden' do
        perform_request

        expect(response).to have_http_status(:forbidden)
      end
    end

    context 'when requester is a guest' do
      let(:headers) { {} }

      it 'returns unauthorized' do
        perform_request

        expect(response).to have_http_status(:unauthorized)
      end
    end
  end

  describe 'GET /admin/users/:id' do
    subject(:perform_request) { get "/admin/users/#{target_user.id}", headers: admin_headers }

    let(:restriction) { create(:user_restriction, user: target_user, moderator: admin) }

    it 'returns user restrictions' do
      restriction

      perform_request

      expect(response).to have_http_status(:ok)
      expect(response_json['user']['restrictions'].first['id']).to eq(restriction.id)
    end
  end

  describe 'POST /admin/users/:user_id/restrictions' do
    subject(:perform_request) do
      post "/admin/users/#{target_user.id}/restrictions",
           params: params,
           headers: admin_headers
    end

    let(:params) do
      {
        restriction: {
          kind: 'posting_ban',
          duration: '1_day',
          reason: 'Spam',
          blocked_areas: [ 'forum', 'lounge' ]
        }
      }
    end

    it 'creates a posting ban' do
      expect { perform_request }.to change(UserRestriction.posting_bans, :count).by(1)

      expect(response).to have_http_status(:created)
      expect(response_json['restriction']['blocked_areas']).to contain_exactly('forum', 'lounge')
    end

    context 'with login ban params' do
      let(:params) do
        {
          restriction: {
            kind: 'login_ban',
            duration: 'permanent',
            reason: 'Abuse'
          }
        }
      end

      it 'creates a login ban' do
        perform_request

        expect(response_json['restriction']).to include('kind' => 'login_ban', 'permanent' => true)
      end
    end
  end

  describe 'PATCH /admin/user_restrictions/:id/revoke' do
    subject(:perform_request) do
      patch "/admin/user_restrictions/#{restriction.id}/revoke", headers: admin_headers
    end

    let(:restriction) { create(:user_restriction, user: target_user, moderator: admin) }

    it 'revokes restriction' do
      perform_request

      expect(response).to have_http_status(:ok)
      expect(restriction.reload).to be_revoked
      expect(response_json['restriction']['revoked_by']['id']).to eq(admin.id)
    end

    it 'is idempotent' do
      perform_request

      expect do
        patch "/admin/user_restrictions/#{restriction.id}/revoke", headers: admin_headers
      end.not_to change { restriction.reload.revoked_at }
      expect(response).to have_http_status(:ok)
    end
  end
end
