RSpec.describe 'User restrictions enforcement', type: :request do
  let(:user) { create(:user) }
  let(:other_user) { create(:user) }
  let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }

  describe 'login bans' do
    let(:restriction) { create(:user_restriction, :login_ban, user: user, reason: 'Severe abuse') }

    it 'blocks sign in' do
      restriction

      post '/sign_in', params: { email: user.email, password: 'password123' }

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('code' => 'account_banned', 'message' => 'Your account is banned')
      expect(response_json['error']['details']).to include('reason' => 'Severe abuse', 'kind' => 'login_ban')
    end

    it 'blocks refresh' do
      post '/sign_in', params: { email: user.email, password: 'password123' }

      restriction
      UserRestrictions::LoginGuardCache.clear(user)

      post '/refresh'

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']['code']).to eq('account_banned')
    end

    it 'blocks authenticated endpoints with an old token' do
      restriction

      get '/me', headers: auth_headers

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']['code']).to eq('account_banned')
    end

    it 'does not repeat the login guard lookup for current user serialization' do
      create(:user_restriction, user: user)

      user_restriction_queries = capture_user_restriction_queries do
        get '/me', headers: auth_headers
      end

      expect(response).to have_http_status(:ok)
      expect(user_restriction_queries.size).to eq(2)
    end
  end

  describe 'posting bans' do
    let(:forum_restriction) do
      create(
        :user_restriction,
        user: user,
        metadata: {
          UserRestriction::FORUM_AREA => true,
          UserRestriction::LOUNGE_AREA => false,
          UserRestriction::MESSAGING_AREA => false
        }
      )
    end
    let(:messaging_restriction) do
      create(
        :user_restriction,
        user: user,
        metadata: {
          UserRestriction::FORUM_AREA => false,
          UserRestriction::LOUNGE_AREA => false,
          UserRestriction::MESSAGING_AREA => true
        }
      )
    end
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category, user: other_user) }
    let(:post_record) { create(:post, topic: topic, user: other_user) }

    it 'allows sign in' do
      forum_restriction

      post '/sign_in', params: { email: user.email, password: 'password123' }

      expect(response).to have_http_status(:ok)
    end

    it 'blocks selected forum writing areas' do
      forum_restriction

      post "/categories/#{category.id}/topics",
           params: { topic: { title: 'Blocked', body: 'Nope' } },
           headers: auth_headers

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']).to include('code' => 'posting_restricted')
      expect(response_json['error']['details']['blocked_areas']).to eq([ 'forum' ])
    end

    it 'does not block reactions' do
      forum_restriction

      expect do
        put "/topics/#{topic.id}/posts/#{post_record.id}/reaction",
            params: { reaction: { kind: 'like' } },
            headers: auth_headers
      end.to change(Reaction, :count).by(1)

      expect(response).to have_http_status(:ok)
    end

    it 'allows unrestricted areas' do
      forum_restriction

      post '/conversations/direct',
           params: { conversation: { user_id: other_user.id } },
           headers: auth_headers

      expect(response).to have_http_status(:created)
    end

    it 'blocks selected messaging writes' do
      messaging_restriction

      post '/conversations/direct',
           params: { conversation: { user_id: other_user.id } },
           headers: auth_headers

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']['details']['blocked_areas']).to eq([ 'messaging' ])
    end

    context 'when restriction is expired' do
      let(:forum_restriction) do
        create(
          :user_restriction,
          user: user,
          starts_at: 2.days.ago,
          expires_at: 1.day.ago,
          metadata: {
            UserRestriction::FORUM_AREA => true
          }
        )
      end

      it 'does not block writes' do
        forum_restriction

        post "/topics/#{topic.id}/posts",
             params: { post: { body: 'Allowed again' } },
             headers: auth_headers

        expect(response).to have_http_status(:created)
      end
    end
  end

  def capture_user_restriction_queries
    user_restriction_queries = []
    subscriber = ActiveSupport::Notifications.subscribe('sql.active_record') do |_name, _started, _finished, _id, payload|
      sql = payload[:sql].to_s
      user_restriction_queries << sql if sql.include?('FROM "user_restrictions"')
    end

    yield

    user_restriction_queries
  ensure
    ActiveSupport::Notifications.unsubscribe(subscriber) if subscriber
  end
end
