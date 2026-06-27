# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe 'SubscriptionsController', type: :request do
  let(:user) { create(:user) }
  let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
  let(:category) { create(:category) }
  let(:topic) { create(:topic, category: category, title: 'Followed topic') }
  let(:lounge_post) { create(:lounge_post, body: 'Followed lounge post body') }
  let(:post_record) { create(:post, topic: topic) }
  let(:subscription) { create(:subscription, user: user, subscribable: topic, last_seen_at: 1.day.ago) }
  let(:lounge_subscription) do
    create(:subscription, user: user, subscribable: lounge_post, last_seen_at: 1.hour.ago)
  end
  let(:subscription_limit_records) do
    create_list(:topic, 5, category: category).map do |followed_topic|
      create(:subscription, user: user, subscribable: followed_topic)
    end
  end

  describe 'POST /subscriptions' do
    it 'calls create response service and renders its response' do
      stub_create_response_service(status: :created)

      post '/subscriptions', params: subscription_params('Topic', topic.id), headers: headers

      expect_create_response_service_with('Topic', topic.id.to_s)
      expect(response).to have_http_status(:created)
      expect(response_json).to eq('subscription' => { 'id' => topic.id })
    end

    it 'user can subscribe Topic' do
      expect do
        post '/subscriptions', params: subscription_params('Topic', topic.id), headers: headers
      end.to change(Subscription, :count).by(1)

      expect(response).to have_http_status(:created)
    end

    it 'user can subscribe LoungePost' do
      expect do
        post '/subscriptions', params: subscription_params('LoungePost', lounge_post.id), headers: headers
      end.to change(Subscription, :count).by(1)

      expect(response).to have_http_status(:created)
    end

    it 'guest cannot subscribe' do
      expect do
        post '/subscriptions', params: subscription_params('Topic', topic.id)
      end.not_to change(Subscription, :count)

      expect_api_error(code: 'unauthorized', status: :unauthorized)
    end

    it 'duplicate subscription does not duplicate' do
      subscription

      expect do
        post '/subscriptions', params: subscription_params('Topic', topic.id), headers: headers
      end.not_to change(Subscription, :count)

      expect(response).to have_http_status(:ok)
    end

    it 'limits subscriptions per type' do
      subscription_limit_records

      expect do
        post '/subscriptions', params: subscription_params('Topic', topic.id), headers: headers
      end.not_to change(Subscription, :count)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']['message']).to eq('Subscription limit reached')
    end

    it 'rejects disallowed type' do
      post '/subscriptions', params: subscription_params('Post', post_record.id), headers: headers

      expect_api_error(code: 'not_found', status: :not_found)
    end

    it 'accepts top-level params' do
      expect do
        post '/subscriptions', params: top_level_subscription_params('Topic', topic.id), headers: headers
      end.to change(Subscription, :count).by(1)

      expect(response).to have_http_status(:created)
    end
  end

  describe 'DELETE /subscriptions' do
    it 'user can unsubscribe' do
      subscription

      expect do
        delete '/subscriptions', params: subscription_params('Topic', topic.id), headers: headers
      end.to change(Subscription, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end

    it 'accepts top-level params' do
      subscription

      expect do
        delete '/subscriptions', params: top_level_subscription_params('Topic', topic.id), headers: headers
      end.to change(Subscription, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end
  end

  describe 'GET /subscriptions' do
    let(:subscription) { create(:subscription, user: user, subscribable: topic, last_seen_at: 1.hour.ago) }
    let(:old_post) { create(:post, topic: topic, created_at: 2.hours.ago) }
    let(:latest_post) { create(:post, topic: topic, created_at: 5.minutes.ago) }
    let(:latest_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: 5.minutes.ago) }

    it 'calls index response builder and renders its response' do
      stub_index_response_builder

      get '/subscriptions', headers: headers

      expect(Subscriptions::IndexResponseBuilder).to have_received(:new).with(user: user)
      expect(response_json).to eq(
        'topics' => [ { 'id' => topic.id } ],
        'lounge_posts' => []
      )
    end

    it 'groups followed items with unread count and last target url' do
      subscription
      old_post
      latest_post
      lounge_subscription
      latest_reply

      get '/subscriptions', headers: headers

      expect(response).to have_http_status(:ok)
      expect(response_json['topics'].first).to include(
        'type' => 'Topic',
        'id' => topic.id,
        'title' => 'Followed topic',
        'unread_count' => 1,
        'last_target_url' => "/topics/#{topic.id}/posts?page=1#post-#{latest_post.id}"
      )
      expect(response_json['lounge_posts'].first).to include(
        'type' => 'LoungePost',
        'unread_count' => 1,
        'last_target_url' => "/lounge/posts/#{lounge_post.id}#lounge-reply-#{latest_reply.id}"
      )
      expect(response_json['topics'].first).to have_key('subscribed_at')
      expect(subscription.reload.unread_count).to eq(1)
      expect(lounge_subscription.reload.unread_count).to eq(1)
      expect(old_post.created_at).to be < subscription.last_seen_at
    end
  end

  describe 'PATCH /subscriptions/seen' do
    it 'updates last_seen_at and last_seen_record_id' do
      subscription
      post_record

      patch(
        '/subscriptions/seen',
        params: subscription_params('Topic', topic.id, post_record.id),
        headers: headers
      )

      expect(response).to have_http_status(:no_content)
      expect(subscription.reload.last_seen_at).to be > 1.minute.ago
      expect(subscription.last_seen_record_id).to eq(post_record.id)
    end

    it 'accepts top-level params' do
      subscription
      post_record

      patch(
        '/subscriptions/seen',
        params: top_level_subscription_params('Topic', topic.id, post_record.id),
        headers: headers
      )

      expect(response).to have_http_status(:no_content)
      expect(subscription.reload.last_seen_record_id).to eq(post_record.id)
    end
  end

  describe 'payload flags' do
    it 'returns subscription flags for guest and member' do
      subscription

      get "/topics/#{topic.id}/posts"

      expect(response_json['topic']).to include('subscribed' => false, 'can_subscribe' => false)

      get "/topics/#{topic.id}/posts", headers: headers

      expect(response_json['topic']).to include('subscribed' => true, 'can_subscribe' => true)
    end
  end

  def subscription_params(type, id, last_seen_record_id = nil)
    payload = {
      subscription: {
        subscribable_type: type,
        subscribable_id: id
      }
    }
    payload[:subscription][:last_seen_record_id] = last_seen_record_id if last_seen_record_id
    payload
  end

  def top_level_subscription_params(type, id, last_seen_record_id = nil)
    payload = {
      subscribable_type: type,
      subscribable_id: id
    }
    payload[:last_seen_record_id] = last_seen_record_id if last_seen_record_id
    payload
  end

  def stub_create_response_service(status:)
    response_service = instance_double(
      Subscriptions::CreateResponseService,
      call: { payload: { subscription: { id: topic.id } }, status: status }
    )

    allow(Subscriptions::CreateResponseService).to receive(:new).and_return(response_service)
  end

  def expect_create_response_service_with(type, id)
    expect(Subscriptions::CreateResponseService).to have_received(:new).with(
      user: user,
      subscribable_type: type,
      subscribable_id: id
    )
  end

  def stub_index_response_builder
    response_builder = instance_double(
      Subscriptions::IndexResponseBuilder,
      call: { topics: [ { id: topic.id } ], lounge_posts: [] }
    )

    allow(Subscriptions::IndexResponseBuilder).to receive(:new).and_return(response_builder)
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
