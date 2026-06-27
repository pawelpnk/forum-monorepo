RSpec.describe Notifications::ReadAllResponseService do
  include ActiveSupport::Testing::TimeHelpers

  describe '#call' do
    subject(:call_service) { described_class.new(user: user).call }

    let(:current_time) { Time.zone.parse('2026-06-27 12:00:00') }
    let(:user) { create(:user) }
    let(:regular_unread_scope) { instance_double(ActiveRecord::Relation, update_all: true) }
    let(:regular_unread_query) { instance_double(Notifications::RegularUnreadQuery, call: regular_unread_scope) }
    let(:unread_count_query) { instance_double(Notifications::UnreadCountQuery, call: 0) }

    around do |example|
      travel_to(current_time) { example.run }
    end

    before do
      allow(Notifications::RegularUnreadQuery).to receive(:new).and_return(regular_unread_query)
      allow(Notifications::UnreadCountQuery).to receive(:new).and_return(unread_count_query)
    end

    it 'calls the regular unread query with user' do
      call_service

      expect(Notifications::RegularUnreadQuery).to have_received(:new).with(user: user)
      expect(regular_unread_query).to have_received(:call)
    end

    it 'marks the returned scope as read' do
      call_service

      expect(regular_unread_scope).to have_received(:update_all).with(read_at: current_time)
    end

    it 'calls the unread count query with user after update all' do
      call_service

      expect(Notifications::UnreadCountQuery).to have_received(:new).with(user: user)
      expect(unread_count_query).to have_received(:call)
    end

    it 'returns unread count payload' do
      expect(call_service).to eq(unread_count: 0)
    end
  end
end
