RSpec.describe Notifications::ReadService do
  include ActiveSupport::Testing::TimeHelpers

  describe '#call' do
    subject(:call_service) { described_class.new(user: user, id: notification_id).call }

    let(:current_time) { Time.zone.parse('2026-06-27 12:00:00') }
    let(:user) { instance_double(User, received_notifications: received_notifications) }
    let(:notification_id) { '42' }
    let(:received_notifications) { instance_double(ActiveRecord::Relation, includes: notifications_with_actor) }
    let(:notifications_with_actor) { instance_double(ActiveRecord::Relation, find: notification) }
    let(:notification) { instance_double(Notification, read_at: read_at, update!: true) }
    let(:read_at) { nil }
    let(:unread_count_query) { instance_double(Notifications::UnreadCountQuery, call: 4) }

    around do |example|
      travel_to(current_time) { example.run }
    end

    before do
      allow(Notifications::UnreadCountQuery).to receive(:new).and_return(unread_count_query)
      allow(NotificationBlueprint).to receive(:render_as_hash)
    end

    it 'finds notification through user received notifications with actor included' do
      call_service

      expect(received_notifications).to have_received(:includes).with(:actor)
      expect(notifications_with_actor).to have_received(:find).with(notification_id)
    end

    it 'updates read at when notification is unread' do
      call_service

      expect(notification).to have_received(:update!).with(read_at: current_time)
    end

    context 'when notification is already read' do
      let(:read_at) { 1.minute.ago }

      it 'does not update read at' do
        call_service

        expect(notification).not_to have_received(:update!)
      end
    end

    it 'calls the unread count query with user after marking read' do
      call_service

      expect(Notifications::UnreadCountQuery).to have_received(:new).with(user: user)
      expect(unread_count_query).to have_received(:call)
    end

    it 'returns notification and unread count' do
      expect(call_service).to eq(
        notification: notification,
        unread_count: 4
      )
    end

    it 'does not call the notification blueprint' do
      call_service

      expect(NotificationBlueprint).not_to have_received(:render_as_hash)
    end
  end
end
