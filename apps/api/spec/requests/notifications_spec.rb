RSpec.describe 'Notifications', type: :request do
  describe 'GET /notifications' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:actor) { create(:user) }
    let(:user_notification) { create(:notification, recipient: user, actor: actor, created_at: 1.hour.ago) }
    let(:newer_user_notification) { create(:notification, recipient: user, actor: actor, created_at: 5.minutes.ago) }
    let(:other_user_notification) { create(:notification, recipient: other_user, actor: actor) }
    let(:chat_notification) { create(:notification, :message, recipient: user, actor: actor, created_at: 1.minute.ago) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }

    context 'when guest' do
      it 'cannot access notifications' do
        get '/notifications'

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'unauthorized')
      end
    end

    context 'when authenticated' do
      before do
        user_notification
        newer_user_notification
        other_user_notification
        chat_notification
      end

      it 'returns only own regular notifications' do
        get '/notifications', headers: auth_headers

        expect(response).to have_http_status(:ok)
        expect(response_json['notifications'].map { |notification| notification['id'] }).to contain_exactly(
          user_notification.id,
          newer_user_notification.id
        )
      end

      it 'returns notifications newest first' do
        get '/notifications', headers: auth_headers

        expect(response_json['notifications'].map { |notification| notification['id'] }).to eq([
          newer_user_notification.id,
          user_notification.id
        ])
      end

      it 'returns infinite pagination metadata' do
        get '/notifications', headers: auth_headers

        expect(response_json['pagination']).to include(
          'next_cursor' => user_notification.id,
          'has_more' => false
        )
      end

      it 'respects limit' do
        get '/notifications', params: { limit: 1 }, headers: auth_headers

        expect(response_json['notifications'].map { |notification| notification['id'] }).to eq([ newer_user_notification.id ])
        expect(response_json['pagination']).to include(
          'next_cursor' => newer_user_notification.id,
          'has_more' => true
        )
      end

      it 'returns notifications before the cursor' do
        get '/notifications', params: { before_id: newer_user_notification.id }, headers: auth_headers

        expect(response_json['notifications'].map { |notification| notification['id'] }).to eq([ user_notification.id ])
        expect(response_json['pagination']).to include(
          'next_cursor' => user_notification.id,
          'has_more' => false
        )
      end

      it 'caps limit at 50' do
        create_list(:notification, 60, recipient: user, actor: actor)

        get '/notifications', params: { limit: 100 }, headers: auth_headers

        expect(response_json['notifications'].length).to eq(50)
      end
    end
  end

  describe 'GET /notifications/unread_count' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:actor) { create(:user) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }

    context 'when guest' do
      it 'returns unauthorized' do
        get '/notifications/unread_count'

        expect(response).to have_http_status(:unauthorized)
      end
    end

    context 'when authenticated' do
      it 'counts only unread own notifications' do
        create(:notification, recipient: user, actor: actor, read_at: nil)
        create(:notification, recipient: user, actor: actor, read_at: 1.minute.ago)
        create(:notification, recipient: other_user, actor: actor, read_at: nil)

        get '/notifications/unread_count', headers: auth_headers

        expect(response).to have_http_status(:ok)
        expect(response_json).to eq('unread_count' => 1)
      end
    end
  end

  describe 'PATCH /notifications/:id/read' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:actor) { create(:user) }
    let(:notification) { create(:notification, recipient: user, actor: actor, read_at: nil) }
    let(:other_notification) { create(:notification, recipient: other_user, actor: actor, read_at: nil) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }

    context 'when guest' do
      it 'returns unauthorized' do
        patch "/notifications/#{notification.id}/read"

        expect(response).to have_http_status(:unauthorized)
      end
    end

    context 'when authenticated' do
      it 'marks own notification as read' do
        patch "/notifications/#{notification.id}/read", headers: auth_headers

        expect(response).to have_http_status(:ok)
        expect(notification.reload.read_at).to be_present
      end

      it 'returns updated notification and unread_count' do
        patch "/notifications/#{notification.id}/read", headers: auth_headers

        expect_notification_shape(response_json['notification'])
        expect(response_json['notification']).to include('id' => notification.id, 'kind' => 'mention')
        expect(response_json['notification']['actor']).to include('id' => actor.id, 'username' => actor.username)
        expect(response_json['unread_count']).to eq(0)
      end

      it 'preloads actor before serializing the read notification' do
        rendered_notifications = []
        allow(NotificationBlueprint).to receive(:render_as_hash).and_wrap_original do |method, rendered_notification, *args|
          rendered_notifications << rendered_notification
          method.call(rendered_notification, *args)
        end

        patch "/notifications/#{notification.id}/read", headers: auth_headers

        expect(rendered_notifications.first.association(:actor)).to be_loaded
      end

      it 'is idempotent' do
        notification.update!(read_at: 1.minute.ago)

        expect {
          patch "/notifications/#{notification.id}/read", headers: auth_headers
        }.not_to change { notification.reload.read_at }
      end

      it 'does not allow marking another users notification' do
        patch "/notifications/#{other_notification.id}/read", headers: auth_headers

        expect_api_error(code: 'not_found', status: :not_found)
      end
    end
  end

  describe 'PATCH /notifications/read_all' do
    subject(:perform_request) { patch '/notifications/read_all', headers: auth_headers }

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:actor) { create(:user) }
    let(:first_notification) { create(:notification, recipient: user, actor: actor, read_at: nil) }
    let(:second_notification) { create(:notification, recipient: user, actor: actor, read_at: nil) }
    let(:other_notification) { create(:notification, recipient: other_user, actor: actor, read_at: nil) }
    let(:message_notification) { create(:notification, :message, recipient: user, actor: actor, read_at: nil) }
    let(:content_report_notification) do
      create(:notification, recipient: user, actor: actor, kind: 'content_report', read_at: nil)
    end
    let(:admin_report_notification) do
      create(:notification, recipient: user, actor: actor, metadata: { target_type: 'admin_report' }, read_at: nil)
    end
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:own_unread_notifications) { [ first_notification, second_notification ] }
    let(:excluded_notifications) { [ message_notification, content_report_notification, admin_report_notification ] }

    context 'when guest' do
      it 'returns unauthorized' do
        patch '/notifications/read_all'

        expect(response).to have_http_status(:unauthorized)
      end
    end

    context 'when authenticated' do
      it 'marks all own unread notifications as read' do
        own_unread_notifications
        other_notification

        perform_request

        expect(response).to have_http_status(:ok)
        expect(own_unread_notifications.map { |notification| notification.reload.read_at }).to all(be_present)
        expect(other_notification.reload.read_at).to be_nil
      end

      it 'does not mark message or admin report notifications as read' do
        first_notification
        excluded_notifications

        perform_request

        expect(first_notification.reload.read_at).to be_present
        expect(excluded_notifications.map { |notification| notification.reload.read_at }).to all(be_nil)
      end

      it 'returns unread_count 0' do
        first_notification
        excluded_notifications

        perform_request

        expect(response_json).to eq('unread_count' => 0)
      end
    end
  end

  describe 'GET /notifications/stream' do
    let(:user) { create(:user) }

    context 'when guest' do
      it 'requires authentication' do
        get '/notifications/stream'

        expect(response).to have_http_status(:unauthorized)
      end
    end

    context 'when only authenticated with refresh cookie' do
      before do
        post '/sign_in', params: { email: user.email, password: 'password123' }
      end

      it 'requires bearer or token param authentication' do
        get '/notifications/stream'

        expect(response).to have_http_status(:unauthorized)
      end
    end

    context 'when authenticated with token param' do
      let(:stream_service) { instance_double(Notifications::StreamService, call: nil) }
      let(:access_token) { Auth::AccessTokenCreatorService.new(user: user).call }
      let(:conditional_headers) do
        {
          'If-None-Match' => '"cached-stream"',
          'If-Modified-Since' => 1.hour.ago.httpdate
        }
      end

      before do
        allow(Notifications::StreamService).to receive(:new).and_return(stream_service)
      end

      it 'uses token-based authentication for EventSource-compatible access' do
        get '/notifications/stream', params: { token: access_token }

        expect(response).to have_http_status(:ok)
        expect(Notifications::StreamService).to have_received(:new)
      end

      it 'sets uncached event stream headers' do
        get '/notifications/stream', params: { token: access_token }

        expect(response).to have_http_status(:ok)
        expect(response.headers['Content-Type']).to include('text/event-stream')
        expect(response.headers['Cache-Control']).to include('no-cache')
        expect(response.headers['Cache-Control']).to include('no-store')
        expect(response.headers['X-Accel-Buffering']).to eq('no')
      end

      it 'does not return not modified for conditional requests' do
        get '/notifications/stream', params: { token: access_token }, headers: conditional_headers

        expect(response).to have_http_status(:ok)
        expect(response.headers['ETag']).to be_blank
        expect(response.headers['Last-Modified']).to be_blank
      end
    end
  end

  def expect_notification_shape(payload)
    expect(payload.keys).to match_array(expected_notification_keys)
  end

  def expected_notification_keys
    %w[
      id kind read_at created_at metadata notifiable_type notifiable_id actor
    ]
  end
end
