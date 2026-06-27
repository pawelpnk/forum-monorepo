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

      it 'uses index payload builder and serializes returned notifications' do
        stub_notifications_index_payload_builder([ user_notification ])

        get '/notifications', params: { limit: 1 }, headers: auth_headers

        expect_notifications_index_payload_builder_with(user, limit: '1')
        expect_notification_blueprint_with([ user_notification ])
        expect(response_json).to eq(index_response_for(user_notification))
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
      it 'renders unread count response builder result' do
        stub_unread_count_response_builder(unread_count: 7)

        get '/notifications/unread_count', headers: auth_headers

        expect(Notifications::UnreadCountResponseBuilder).to have_received(:new).with(user: user)
        expect(response_json).to eq('unread_count' => 7)
      end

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
      it 'uses read service and serializes returned notification' do
        stub_notifications_read_service(notification: notification, unread_count: 2)

        patch "/notifications/#{notification.id}/read", headers: auth_headers

        expect_notifications_read_service_with(user, notification.id.to_s)
        expect_notification_blueprint_with(notification)
        expect(response_json).to eq(read_response_for(notification, unread_count: 2))
      end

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
      it 'renders read all response service result' do
        stub_read_all_response_service(unread_count: 0)

        perform_request

        expect(Notifications::ReadAllResponseService).to have_received(:new).with(user: user)
        expect(response_json).to eq('unread_count' => 0)
      end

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

  def stub_notifications_index_payload_builder(notifications)
    payload = { notifications: notifications, pagination: { has_more: false } }
    index_payload_builder = instance_double(Notifications::IndexPayloadBuilder, call: payload)

    allow(Notifications::IndexPayloadBuilder).to receive(:new).and_return(index_payload_builder)
    allow(NotificationBlueprint).to receive(:render_as_hash).and_return(
      notifications.map { |notification| { id: notification.id } }
    )
  end

  def expect_notifications_index_payload_builder_with(user, expected_params)
    expect(Notifications::IndexPayloadBuilder).to have_received(:new).with(
      user: user,
      params: request_params_including(expected_params)
    )
  end

  def expect_notification_blueprint_with(value)
    expect(NotificationBlueprint).to have_received(:render_as_hash).with(value, {})
  end

  def index_response_for(notification)
    {
      'notifications' => [ { 'id' => notification.id } ],
      'pagination' => { 'has_more' => false }
    }
  end

  def stub_unread_count_response_builder(unread_count:)
    response_builder = instance_double(
      Notifications::UnreadCountResponseBuilder,
      call: { unread_count: unread_count }
    )

    allow(Notifications::UnreadCountResponseBuilder).to receive(:new).and_return(response_builder)
  end

  def stub_notifications_read_service(notification:, unread_count:)
    read_service = instance_double(
      Notifications::ReadService,
      call: { notification: notification, unread_count: unread_count }
    )

    allow(Notifications::ReadService).to receive(:new).and_return(read_service)
    allow(NotificationBlueprint).to receive(:render_as_hash).and_return(id: notification.id)
  end

  def expect_notifications_read_service_with(user, id)
    expect(Notifications::ReadService).to have_received(:new).with(user: user, id: id)
  end

  def read_response_for(notification, unread_count:)
    {
      'notification' => { 'id' => notification.id },
      'unread_count' => unread_count
    }
  end

  def stub_read_all_response_service(unread_count:)
    response_service = instance_double(Notifications::ReadAllResponseService, call: { unread_count: unread_count })

    allow(Notifications::ReadAllResponseService).to receive(:new).and_return(response_service)
  end

  def request_params_including(expected_params)
    satisfy do |request_params|
      expected_params.all? { |key, value| request_params[key] == value }
    end
  end
end
