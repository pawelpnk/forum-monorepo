# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe 'BookmarksController', type: :request do
  let(:user) { create(:user) }
  let(:headers) { { 'Authorization' => "Bearer #{Auth::AccessTokenCreatorService.new(user: user).call}" } }
  let(:category) { create(:category) }
  let(:topic) { create(:topic, category: category, title: 'Saved topic') }
  let(:post_record) { create(:post, topic: topic, body: 'Saved forum post body') }
  let(:lounge_post) { create(:lounge_post, body: 'Saved lounge post body') }
  let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, body: 'Saved lounge reply body') }
  let(:topic_bookmark) { create(:bookmark, user: user, bookmarkable: topic) }
  let(:post_bookmark) { create(:bookmark, user: user, bookmarkable: post_record) }
  let(:lounge_post_bookmark) { create(:bookmark, user: user, bookmarkable: lounge_post) }
  let(:lounge_reply_bookmark) { create(:bookmark, user: user, bookmarkable: lounge_reply) }
  let(:bookmark_limit_records) do
    create_list(:topic, 20, category: category).map do |saved_topic|
      create(:bookmark, user: user, bookmarkable: saved_topic)
    end
  end

  describe 'POST /bookmarks' do
    it 'calls create response service and renders returned payload' do
      service_response = { payload: { bookmark: { type: 'Topic', id: topic.id } }, status: :created }
      create_response_service = instance_double(Bookmarks::CreateResponseService, call: service_response)

      allow(Bookmarks::CreateResponseService).to receive(:new).and_return(create_response_service)

      post '/bookmarks', params: bookmark_params('Topic', topic.id), headers: headers

      expect(Bookmarks::CreateResponseService).to have_received(:new).with(
        user: user,
        bookmarkable_type: 'Topic',
        bookmarkable_id: topic.id.to_s
      )
      expect(response).to have_http_status(:created)
      expect(response_json['bookmark']).to include('type' => 'Topic', 'id' => topic.id)
    end

    it 'user can bookmark each allowed type' do
      expect do
        post '/bookmarks', params: bookmark_params('Topic', topic.id), headers: headers
        post '/bookmarks', params: bookmark_params('Post', post_record.id), headers: headers
        post '/bookmarks', params: bookmark_params('LoungePost', lounge_post.id), headers: headers
        post '/bookmarks', params: bookmark_params('LoungeReply', lounge_reply.id), headers: headers
      end.to change(Bookmark, :count).by(4)

      expect(response).to have_http_status(:created)
    end

    it 'guest cannot bookmark' do
      expect do
        post '/bookmarks', params: bookmark_params('Topic', topic.id)
      end.not_to change(Bookmark, :count)

      expect_api_error(code: 'unauthorized', status: :unauthorized)
    end

    it 'duplicate bookmark does not duplicate' do
      topic_bookmark

      expect do
        post '/bookmarks', params: bookmark_params('Topic', topic.id), headers: headers
      end.not_to change(Bookmark, :count)

      expect(response).to have_http_status(:ok)
    end

    it 'limits bookmarks per type' do
      bookmark_limit_records

      expect do
        post '/bookmarks', params: bookmark_params('Topic', topic.id), headers: headers
      end.not_to change(Bookmark, :count)

      expect(response).to have_http_status(:forbidden)
      expect(response_json['error']['message']).to eq('Bookmark limit reached')
    end

    it 'rejects disallowed type' do
      post '/bookmarks', params: bookmark_params('User', user.id), headers: headers

      expect_api_error(code: 'not_found', status: :not_found)
    end

    it 'accepts top-level bookmark params' do
      post '/bookmarks', params: top_level_bookmark_params('Topic', topic.id), headers: headers

      expect(response).to have_http_status(:created)
      expect(response_json['bookmark']).to include('type' => 'Topic', 'id' => topic.id)
    end
  end

  describe 'DELETE /bookmarks' do
    it 'user can unbookmark' do
      topic_bookmark

      expect do
        delete '/bookmarks', params: bookmark_params('Topic', topic.id), headers: headers
      end.to change(Bookmark, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end

    it 'accepts top-level bookmark params' do
      topic_bookmark

      expect do
        delete '/bookmarks', params: top_level_bookmark_params('Topic', topic.id), headers: headers
      end.to change(Bookmark, :count).by(-1)

      expect(response).to have_http_status(:no_content)
    end
  end

  describe 'GET /bookmarks' do
    it 'calls index response builder and renders returned payload' do
      payload = { topics: [], posts: [], lounge_posts: [], lounge_replies: [] }
      index_response_builder = instance_double(Bookmarks::IndexResponseBuilder, call: payload)

      allow(Bookmarks::IndexResponseBuilder).to receive(:new).and_return(index_response_builder)

      get '/bookmarks', headers: headers

      expect(Bookmarks::IndexResponseBuilder).to have_received(:new).with(user: user)
      expect(response).to have_http_status(:ok)
      expect(response_json).to eq(
        'topics' => [],
        'posts' => [],
        'lounge_posts' => [],
        'lounge_replies' => []
      )
    end

    it 'groups saved items' do
      topic_bookmark
      post_bookmark
      lounge_post_bookmark
      lounge_reply_bookmark

      get '/bookmarks', headers: headers

      expect(response).to have_http_status(:ok)
      expect(response_json['topics'].first).to include(
        'type' => 'Topic',
        'id' => topic.id,
        'title' => 'Saved topic',
        'url' => "/topics/#{topic.id}/posts"
      )
      expect(response_json['posts'].first).to include('type' => 'Post')
      expect(response_json['lounge_posts'].first).to include('type' => 'LoungePost')
      expect(response_json['lounge_replies'].first).to include('type' => 'LoungeReply')
      expect(response_json['topics'].first).to have_key('bookmarked_at')
    end
  end

  describe 'payload flags' do
    it 'returns bookmark flags for guest and member' do
      topic_bookmark
      post_bookmark

      get "/topics/#{topic.id}/posts"

      expect(response_json['topic']).to include('bookmarked' => false, 'can_bookmark' => false)
      expect(response_json['posts'].first).to include('bookmarked' => false, 'can_bookmark' => false)

      get "/topics/#{topic.id}/posts", headers: headers

      expect(response_json['topic']).to include('bookmarked' => true, 'can_bookmark' => true)
      expect(response_json['posts'].first).to include('bookmarked' => true, 'can_bookmark' => true)
    end
  end

  def bookmark_params(type, id)
    {
      bookmark: {
        bookmarkable_type: type,
        bookmarkable_id: id
      }
    }
  end

  def top_level_bookmark_params(type, id)
    {
      bookmarkable_type: type,
      bookmarkable_id: id
    }
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
