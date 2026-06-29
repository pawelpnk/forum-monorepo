RSpec.describe Posts::IndexPayloadBuilder do
  describe '#call' do
    subject(:call_builder) do
      described_class.new(
        topic_id: topic.id,
        params: params
      ).call
    end

    let(:topic) { create(:topic) }
    let(:params) { { page: 2, per_page: 10 } }
    let(:pagination_params) { { page: 2, per_page: 10 } }
    let(:posts) { [ create(:post, topic: topic) ] }
    let(:query_scope) { Post.where(topic: topic) }
    let(:query_result) { { topic: topic, records: posts, pagination_scope: query_scope } }
    let(:pagination) { { page: 2, per_page: 10, total_pages: 1, total_count: 1 } }
    let(:pagination_params_builder) { instance_double(Pagination::Params, call: pagination_params) }
    let(:query) { instance_double(Posts::PaginatedListQuery, call: query_result) }
    let(:pagination_builder) { instance_double(Pagination::MetadataBuilder, call: pagination) }

    before do
      allow(Pagination::Params).to receive(:new).and_return(pagination_params_builder)
      allow(Posts::PaginatedListQuery).to receive(:new).and_return(query)
      allow(Pagination::MetadataBuilder).to receive(:new).and_return(pagination_builder)
    end

    it 'builds pagination params with the posts query default per page' do
      call_builder

      expect(Pagination::Params).to have_received(:new).with(
        params: params,
        default_per_page: Posts::PaginatedListQuery::DEFAULT_PER_PAGE
      )
    end

    it 'builds the paginated posts query with topic id and pagination params' do
      call_builder

      expect(Posts::PaginatedListQuery).to have_received(:new).with(
        topic_id: topic.id,
        page: 2,
        per_page: 10
      )
    end

    it 'calls the query' do
      call_builder

      expect(query).to have_received(:call).once
    end

    it 'builds pagination metadata with query scope and pagination params' do
      call_builder

      expect(Pagination::MetadataBuilder).to have_received(:new).with(
        scope: query_scope,
        page: 2,
        per_page: 10
      )
    end

    it 'returns topic, posts, and pagination' do
      expect(call_builder).to eq(
        topic: topic,
        posts: posts,
        pagination: pagination
      )
    end
  end
end
