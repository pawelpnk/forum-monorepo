RSpec.describe Subscriptions::UnreadTopicPostCountsByTopicIdQuery do
  include ActiveSupport::Testing::TimeHelpers

  describe '#call' do
    subject(:result) { described_class.new(subscriptions: subscriptions).call }

    let(:user) { create(:user) }
    let(:topic) { create(:topic, user: user) }
    let(:other_topic) { create(:topic) }

    context 'when subscriptions are empty' do
      let(:subscriptions) { [] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end

    context 'with topic subscriptions' do
      let(:other_subscription) do
        create(
          :subscription,
          user: user,
          subscribable: other_topic,
          created_at: 2.days.ago,
          last_seen_at: 1.day.ago
        )
      end
      let(:subscription) do
        create(
          :subscription,
          user: user,
          subscribable: topic,
          created_at: 2.days.ago,
          last_seen_at: 1.day.ago
        )
      end
      let(:subscriptions) { [ subscription, other_subscription ] }

      it 'returns unread post counts by topic id' do
        create(:post, topic: topic, created_at: 2.days.ago)
        create(:post, topic: topic, created_at: 1.hour.ago)
        create(:post, topic: other_topic, created_at: 1.hour.ago)

        expect(result).to eq(
          topic.id => 1,
          other_topic.id => 1
        )
      end
    end

    context 'when last_seen_at is present' do
      let(:subscription) do
        create(
          :subscription,
          user: user,
          subscribable: topic,
          created_at: 3.days.ago,
          last_seen_at: 1.day.ago
        )
      end
      let(:subscriptions) { [ subscription ] }

      it 'uses last_seen_at as the cutoff' do
        create(:post, topic: topic, created_at: 2.days.ago)
        create(:post, topic: topic, created_at: 1.hour.ago)

        expect(result).to eq(topic.id => 1)
      end
    end

    context 'when last_seen_at is nil' do
      let(:subscription) do
        create(
          :subscription,
          user: user,
          subscribable: topic,
          created_at: 1.day.ago,
          last_seen_at: nil
        )
      end
      let(:subscriptions) { [ subscription ] }

      it 'falls back to subscription created_at as the cutoff' do
        create(:post, topic: topic, created_at: 2.days.ago)
        create(:post, topic: topic, created_at: 1.hour.ago)

        expect(result).to eq(topic.id => 1)
      end
    end

    context 'when last_seen_at and created_at are nil' do
      let(:current_time) { Time.zone.local(2026, 1, 1, 12, 0, 0) }
      let(:subscription) do
        Subscription.new(
          subscribable: topic,
          subscribable_id: topic.id,
          subscribable_type: 'Topic',
          created_at: nil,
          last_seen_at: nil
        )
      end
      let(:subscriptions) { [ subscription ] }

      it 'falls back to Time.current as the cutoff' do
        travel_to(current_time) do
          create(:post, topic: topic, created_at: 1.minute.ago)
          create(:post, topic: topic, created_at: 1.minute.from_now)

          expect(result).to eq(topic.id => 1)
        end
      end
    end

    context 'with posts at or before the cutoff' do
      let(:cutoff) { 1.day.ago }
      let(:subscription) do
        create(
          :subscription,
          user: user,
          subscribable: topic,
          created_at: 2.days.ago,
          last_seen_at: cutoff
        )
      end
      let(:subscriptions) { [ subscription ] }

      it 'does not count them' do
        create(:post, topic: topic, created_at: 2.days.ago)
        create(:post, topic: topic, created_at: cutoff)
        create(:post, topic: topic, created_at: 1.hour.ago)

        expect(result).to eq(topic.id => 1)
      end
    end
  end
end
