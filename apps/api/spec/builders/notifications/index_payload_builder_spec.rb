RSpec.describe Notifications::IndexPayloadBuilder do
  describe '#call' do
    subject(:build_payload) { described_class.new(user: user, params: params).call }

    let(:user) { create(:user) }
    let(:params) { ActionController::Parameters.new(before_id: '12', limit: '5') }
    let(:pagination_params) { { before_id: '12', limit: 5 } }
    let(:pagination_params_builder) { instance_double(Pagination::CursorParams, call: pagination_params) }
    let(:notifications) { [ instance_double(Notification) ] }
    let(:filtered_scope) { instance_double(ActiveRecord::Relation) }
    let(:query_result) { { records: notifications, pagination_scope: filtered_scope } }
    let(:query) { instance_double(Notifications::ListQuery, call: query_result) }
    let(:pagination) { { next_cursor: 12, has_more: true } }
    let(:pagination_builder) { instance_double(Pagination::InfiniteMetadataBuilder, call: pagination) }

    before do
      allow(Pagination::CursorParams).to receive(:new).and_return(pagination_params_builder)
      allow(Notifications::ListQuery).to receive(:new).and_return(query)
      allow(Pagination::InfiniteMetadataBuilder).to receive(:new).and_return(pagination_builder)
      allow(NotificationBlueprint).to receive(:render_as_hash)
    end

    it 'builds cursor pagination params with default limit 20' do
      build_payload

      expect(Pagination::CursorParams).to have_received(:new).with(params: params, default_limit: 20)
      expect(pagination_params_builder).to have_received(:call)
    end

    it 'builds notifications list query with user, before id, and limit' do
      build_payload

      expect(Notifications::ListQuery).to have_received(:new).with(
        user: user,
        before_id: '12',
        limit: 5
      )
    end

    it 'loads notifications with query.call' do
      build_payload

      expect(query).to have_received(:call)
    end

    it 'uses query result records as notifications' do
      expect(build_payload[:notifications]).to eq(notifications)
    end

    it 'builds pagination metadata with filtered scope and notifications' do
      build_payload

      expect(Pagination::InfiniteMetadataBuilder).to have_received(:new).with(
        scope: filtered_scope,
        records: notifications
      )
      expect(pagination_builder).to have_received(:call)
    end

    it 'returns notifications and pagination' do
      expect(build_payload).to eq(
        notifications: notifications,
        pagination: pagination
      )
    end

    it 'does not call the notification blueprint' do
      build_payload

      expect(NotificationBlueprint).not_to have_received(:render_as_hash)
    end
  end
end
