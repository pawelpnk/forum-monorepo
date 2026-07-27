RSpec.describe Topics::IndexPayloadBuilder do
  describe '#call' do
    subject(:call_builder) do
      described_class.new(
        category: category,
        current_user: current_user,
        params: params
      ).call
    end

    let(:category) { create(:category) }
    let(:current_user) { create(:user) }
    let(:params) { { page: 2, per_page: 10 } }
    let(:pagination_params) { { page: 2, per_page: 10 } }
    let(:topics) { [ create(:topic, category: category) ] }
    let(:query_scope) { Topic.where(category: category) }
    let(:query_result) { { records: topics, pagination_scope: query_scope } }
    let(:serialization_context) { { subscribed_topic_ids_by_current_user: Set[topics.first.id] } }
    let(:pagination) { { page: 2, per_page: 10, total_pages: 1, total_count: 1 } }
    let(:pagination_params_builder) { instance_double(Pagination::Params, call: pagination_params) }
    let(:query) { instance_double(Topics::PaginatedListQuery, call: query_result) }
    let(:serialization_context_builder) do
      instance_double(Topics::IndexSerializationContextBuilder, call: serialization_context)
    end
    let(:pagination_builder) { instance_double(Pagination::MetadataBuilder, call: pagination) }

    before do
      allow(Pagination::Params).to receive(:new).and_return(pagination_params_builder)
      allow(Topics::PaginatedListQuery).to receive(:new).and_return(query)
      allow(Topics::IndexSerializationContextBuilder).to receive(:new).and_return(serialization_context_builder)
      allow(Pagination::MetadataBuilder).to receive(:new).and_return(pagination_builder)
    end

    it 'builds pagination params with the default per page' do
      call_builder

      expect(Pagination::Params).to have_received(:new).with(
        params: params,
        default_per_page: 20
      )
    end

    it 'builds the paginated topics query' do
      call_builder

      expect(Topics::PaginatedListQuery).to have_received(:new).with(
        category: category,
        page: 2,
        per_page: 10
      )
    end

    it 'calls the query' do
      call_builder

      expect(query).to have_received(:call).once
    end

    it 'builds the serialization context with topics and current user' do
      call_builder

      expect(Topics::IndexSerializationContextBuilder).to have_received(:new).with(
        topics: topics,
        current_user: current_user
      )
    end

    it 'builds pagination metadata with query result pagination scope and pagination params' do
      call_builder

      expect(Pagination::MetadataBuilder).to have_received(:new).with(
        scope: query_scope,
        page: 2,
        per_page: 10
      )
    end

    it 'returns topics, serialization context, and pagination' do
      expect(call_builder).to eq(
        topics: topics,
        serialization_context: serialization_context,
        pagination: pagination
      )
    end
  end
end
