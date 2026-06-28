RSpec.describe LoungePosts::IndexPayloadBuilder do
  describe '#call' do
    subject(:build_payload) { described_class.new(current_user: current_user, params: params).call }

    let(:current_user) { create(:user) }
    let(:params) { ActionController::Parameters.new(before_id: '9', limit: '2') }
    let(:pagination_params) { { before_id: '9', limit: 2 } }
    let(:pagination_params_builder) { instance_double(Pagination::CursorParams, call: pagination_params) }
    let(:lounge_posts) { [ instance_double(LoungePost) ] }
    let(:pagination_scope) { instance_double(ActiveRecord::Relation) }
    let(:query_result) { { records: lounge_posts, pagination_scope: pagination_scope } }
    let(:query) { instance_double(LoungePosts::ListQuery, call: query_result) }
    let(:serialization_context) { { mentioned_users_by_lounge_post_id: {} } }
    let(:context_builder) { instance_double(LoungePosts::IndexSerializationContextBuilder, call: serialization_context) }
    let(:pagination) { { next_cursor: 9, has_more: true } }
    let(:pagination_builder) { instance_double(Pagination::InfiniteMetadataBuilder, call: pagination) }

    before do
      allow(Pagination::CursorParams).to receive(:new).and_return(pagination_params_builder)
      allow(LoungePosts::ListQuery).to receive(:new).and_return(query)
      allow(LoungePosts::IndexSerializationContextBuilder).to receive(:new).and_return(context_builder)
      allow(Pagination::InfiniteMetadataBuilder).to receive(:new).and_return(pagination_builder)
      allow(LoungePostBlueprint).to receive(:render_as_hash)
    end

    it 'builds cursor pagination params with default limit 20' do
      build_payload

      expect(Pagination::CursorParams).to have_received(:new).with(params: params, default_limit: 20)
      expect(pagination_params_builder).to have_received(:call)
    end

    it 'builds the lounge posts list query with before id and limit' do
      build_payload

      expect(LoungePosts::ListQuery).to have_received(:new).with(before_id: '9', limit: 2)
    end

    it 'loads lounge posts with query.call' do
      build_payload

      expect(query).to have_received(:call)
    end

    it 'uses query result records as lounge posts' do
      expect(build_payload[:lounge_posts]).to eq(lounge_posts)
    end

    it 'builds the serialization context with lounge posts and current user' do
      build_payload

      expect(LoungePosts::IndexSerializationContextBuilder).to have_received(:new).with(
        lounge_posts: lounge_posts,
        current_user: current_user
      )
    end

    it 'builds pagination metadata with query scope and lounge posts' do
      build_payload

      expect(Pagination::InfiniteMetadataBuilder).to have_received(:new).with(
        scope: pagination_scope,
        records: lounge_posts
      )
    end

    it 'returns lounge posts, serialization context, and pagination' do
      expect(build_payload).to eq(
        lounge_posts: lounge_posts,
        serialization_context: serialization_context,
        pagination: pagination
      )
    end

    it 'does not call LoungePostBlueprint' do
      build_payload

      expect(LoungePostBlueprint).not_to have_received(:render_as_hash)
    end
  end
end
