RSpec.describe 'Categories::TopicsController', type: :request do
  include ActiveSupport::Testing::TimeHelpers
  RSpec::Matchers.define_negated_matcher :not_change, :change

  describe 'POST /categories/:id/topics' do
    let(:category) { create(:category, name: 'Backend') }
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }
    let(:topic_params) { { topic: { title: 'ActiveRecord', body: 'Let us discuss associations.' } } }
    let(:current_time) { Time.zone.local(2026, 4, 27, 12, 0, 0) }

    context 'when guest' do
      it 'cannot create topic and returns 401' do
        expect { create_topic }.to not_change(Topic, :count).and not_change(Post, :count)

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include('code' => 'unauthorized', 'message' => 'You need to sign in first')
      end
    end

    context 'when authenticated' do
      it 'creates a topic and first post' do
        expect { create_topic(headers: auth_headers) }.to change(Topic, :count).by(1).and change(Post, :count).by(1)
      end

      it 'returns 201 created' do
        create_topic(headers: auth_headers)

        expect(response).to have_http_status(:created)
      end

      it 'returns the created topic payload' do
        create_topic(headers: auth_headers)

        expect(response_json['topic']).to include(
          'id' => Topic.last.id,
          'title' => 'ActiveRecord',
          'category_id' => category.id,
          'can_delete' => false
        )
      end

      it 'keeps the create response shape' do
        create_topic(headers: auth_headers)

        expect_topic_shape(response_json['topic'])
      end

      it 'returns subscribed true for the auto-subscribed creator' do
        create_topic(headers: auth_headers)

        expect(response_json['topic']).to include('subscribed' => true)
      end

      it 'uses index serialization context for the create payload' do
        allow(::Topics::IndexSerializationContextBuilder).to receive(:new).and_call_original

        create_topic(headers: auth_headers)

        expect_topic_serialization_context_for(Topic.last, user)
      end

      it 'assigns the created topic to current_user' do
        create_topic(headers: auth_headers)

        expect(Topic.last.user).to eq(user)
      end

      it 'assigns the created post to current_user' do
        create_topic(headers: auth_headers)

        expect(Post.last.user).to eq(user)
      end

      it 'assigns the created post to the created topic' do
        create_topic(headers: auth_headers)

        expect(Post.last.topic).to eq(Topic.last)
      end

      it 'auto-subscribes the author after creating topic' do
        expect { create_topic(headers: auth_headers) }.to change(Subscription, :count).by(1)

        expect(Subscription.last.user).to eq(user)
        expect(Subscription.last.subscribable).to eq(Topic.last)
      end

      it 'fails when auto-subscribe would exceed subscription limit' do # rubocop:disable RSpec/ExampleLength
        create_list(:topic, 5, category: category).each do |followed_topic|
          create(:subscription, user: user, subscribable: followed_topic)
        end

        expect { create_topic(headers: auth_headers) }.to not_change(Topic, :count).and not_change(Post, :count)
        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']['message']).to eq(
          'Subscription limit reached. Unfollow something before creating a new thread.'
        )
      end

      it 'ignores user_id from params if sent' do
        create_topic(
          params: { topic: { title: 'ActiveRecord', body: 'Let us discuss associations.', user_id: other_user.id } },
          headers: auth_headers
        )

        expect(Topic.last.user).to eq(user)
        expect(Post.last.user).to eq(user)
      end
    end

    context 'when member has fewer than 3 topics today' do
      around do |example|
        travel_to(current_time) { example.run }
      end

      before do
        create_list(:topic, 2, user: user)
      end

      it 'creates a topic' do
        expect { create_topic(headers: auth_headers) }.to change(Topic, :count).by(1).and change(Post, :count).by(1)
      end
    end

    context 'when member has already created 3 topics today' do
      around do |example|
        travel_to(current_time) { example.run }
      end

      before do
        create_list(:topic, 3, user: user)
      end

      it 'returns forbidden' do
        create_topic(headers: auth_headers)

        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']).to include(
          'code' => 'forbidden',
          'message' => 'Daily topic limit reached'
        )
      end

      it 'does not create a 4th topic' do
        expect { create_topic(headers: auth_headers) }.to not_change(Topic, :count).and not_change(Post, :count)
      end
    end

    context 'when member created 3 topics yesterday' do
      around do |example|
        travel_to(current_time) { example.run }
      end

      before do
        create_list(:topic, 3, user: user, created_at: current_time.yesterday)
      end

      it 'creates a topic today' do
        expect { create_topic(headers: auth_headers) }.to change(Topic, :count).by(1).and change(Post, :count).by(1)
      end
    end

    context 'when admin has already created 3 topics today' do
      around do |example|
        travel_to(current_time) { example.run }
      end

      before do
        create_list(:topic, 3, user: admin)
      end

      it 'creates a topic' do
        expect { create_topic(headers: admin_headers) }.to change(Topic, :count).by(1).and change(Post, :count).by(1)
      end
    end

    context 'when title is blank' do
      it 'returns 422' do
        expect do
          create_topic(params: { topic: { title: '', body: 'Let us discuss associations.' } }, headers: auth_headers)
        end.to not_change(Topic, :count).and not_change(Post, :count)

        expect_api_error(code: 'validation_error', status: :unprocessable_entity)
      end
    end

    context 'when body is blank' do
      it 'returns 422 and rolls back topic creation' do
        expect do
          create_topic(params: { topic: { title: 'ActiveRecord', body: '' } }, headers: auth_headers)
        end.to not_change(Topic, :count).and not_change(Post, :count)

        expect_api_error(code: 'validation_error', status: :unprocessable_entity)
      end
    end

    context 'when topic param is missing' do
      it 'returns 400' do
        expect { create_topic(params: {}, headers: auth_headers) }.to not_change(Topic, :count).and not_change(Post, :count)

        expect_api_error(code: 'bad_request', status: :bad_request)
      end
    end

    context 'when category does not exist' do
      it 'returns 404' do
        expect do
          post '/categories/999999/topics', params: topic_params, headers: auth_headers
        end.to not_change(Topic, :count).and not_change(Post, :count)

        expect_api_error(code: 'not_found', status: :not_found)
      end
    end
  end

  describe 'GET /categories/:id/topics' do
    let(:category_frontend) { create(:category, name: 'Frontend') }
    let(:category_backend) { create(:category, name: 'Backend') }
    let(:category) { create(:category, name: 'DevOps') }
    let(:default_pagination) do
      {
        'page' => 1,
        'per_page' => 20,
        'total_pages' => 1,
        'total_count' => 2,
        'has_next_page' => false,
        'has_prev_page' => false
      }
    end

    before do
      create(:topic, category: category_frontend, title: 'React Query')
      create(:topic, category: category_frontend, title: 'Vite')
      create(:topic, category: category_backend, title: 'Rails')
    end

    it 'returns 200 and topics for the category' do
      get "/categories/#{category_frontend.id}/topics"

      expect(response).to have_http_status(:ok)
      expect(response_json['topics']).to be_an(Array)
      expect(response_json['topics'].map { |topic| topic['category_id'] }.uniq).to eq([ category_frontend.id ])
      expect(response_json['topics'].first).to include('id', 'title', 'category_id', 'can_delete')
    end

    it 'returns default pagination metadata' do
      get "/categories/#{category_frontend.id}/topics"

      expect(response_json['pagination']).to include(default_pagination)
    end

    it 'returns 200 and an empty list when category has no topics' do
      get "/categories/#{category.id}/topics"

      expect(response).to have_http_status(:ok)
      expect(response_json['topics']).to eq([])
      expect(response_json['pagination']).to include('total_count' => 0)
    end

    it 'returns 404 when category does not exist' do
      get '/categories/999999/topics'

      expect_api_error(code: 'not_found', status: :not_found)
    end

    context 'when guest' do
      it 'returns can_delete false' do
        get "/categories/#{category_frontend.id}/topics"

        expect(response_json['topics'].first['can_delete']).to be(false)
      end
    end

    context 'when member' do
      let(:user) { create(:user) }
      let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }

      it 'returns can_delete false' do
        get "/categories/#{category_frontend.id}/topics", headers: auth_headers

        expect(response_json['topics'].first['can_delete']).to be(false)
      end
    end

    context 'when admin' do
      let(:admin) { create(:user, :admin) }
      let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }

      it 'returns can_delete true' do
        get "/categories/#{category_frontend.id}/topics", headers: admin_headers

        expect(response_json['topics'].first['can_delete']).to be(true)
      end
    end

    context 'with pagination params' do
      let(:requested_pagination) do
        {
          'page' => 2,
          'per_page' => 2,
          'total_pages' => 2,
          'total_count' => 3,
          'has_next_page' => false,
          'has_prev_page' => true
        }
      end

      before do
        create(:topic, category: category_frontend, title: 'TypeScript')
      end

      it 'returns requested page' do
        get "/categories/#{category_frontend.id}/topics", params: { page: 2, per_page: 2 }

        expect(response_json['topics'].map { |topic| topic['title'] }).to eq([ 'TypeScript' ])
      end

      it 'returns requested pagination metadata' do
        get "/categories/#{category_frontend.id}/topics", params: { page: 2, per_page: 2 }

        expect(response_json['pagination']).to include(requested_pagination)
      end

      it 'caps per_page at 50' do
        get "/categories/#{category_frontend.id}/topics", params: { per_page: 100 }

        expect(response_json['pagination']['per_page']).to eq(50)
      end
    end
  end

  describe 'DELETE /categories/:category_id/topics/:id' do
    let(:user) { create(:user) }
    let(:admin) { create(:user, :admin) }
    let(:category) { create(:category) }
    let(:other_category) { create(:category) }
    let(:topic) { create(:topic, category: category, user: user) }
    let(:auth_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
    let(:admin_headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: admin).call}" } }

    context 'when guest' do
      it 'cannot delete topic' do
        delete_topic

        expect(response).to have_http_status(:unauthorized)
        expect(response_json['error']).to include(
          'code' => 'unauthorized',
          'message' => 'You need to sign in first'
        )
      end
    end

    context 'when member' do
      it 'returns forbidden' do
        delete_topic(headers: auth_headers)

        expect(response).to have_http_status(:forbidden)
        expect(response_json['error']).to include(
          'code' => 'forbidden',
          'message' => 'You cannot delete this topic'
        )
      end

      it 'does not remove topic' do
        delete_topic(headers: auth_headers)

        expect(Topic.exists?(topic.id)).to be(true)
      end
    end

    context 'when admin' do
      it 'returns no_content' do
        delete_topic(headers: admin_headers)

        expect(response).to have_http_status(:no_content)
      end

      it 'removes topic' do
        topic

        expect { delete_topic(headers: admin_headers) }.to change(Topic, :count).by(-1)
      end

      it 'removes associated posts' do
        create(:post, topic: topic)

        expect { delete_topic(headers: admin_headers) }.to change(Post, :count).by(-1)
      end
    end

    context 'when topic is looked up through the wrong category path' do
      it 'does not delete topic' do
        delete "/categories/#{other_category.id}/topics/#{topic.id}", headers: admin_headers

        expect_api_error(code: 'not_found', status: :not_found)
        expect(Topic.exists?(topic.id)).to be(true)
      end
    end
  end

  def create_topic(params: topic_params, headers: {})
    post "/categories/#{category.id}/topics", params: params, headers: headers
  end

  def delete_topic(headers: {})
    delete "/categories/#{category.id}/topics/#{topic.id}", headers: headers
  end

  def expect_topic_shape(payload)
    expect(payload.keys).to match_array(expected_topic_keys)
  end

  def expected_topic_keys
    %w[
      id title category_id can_delete bookmarked can_bookmark
      subscribed can_subscribe
    ]
  end

  def expect_topic_serialization_context_for(topic, current_user)
    expect(::Topics::IndexSerializationContextBuilder).to have_received(:new).with(
      topics: [ topic ],
      current_user: current_user
    )
  end
end
