RSpec.describe Subscriptions::UnreadCountsContextBuilder do
  describe '#call' do
    subject(:result) { described_class.new(subscriptions: subscriptions).call }

    let(:user) { create(:user) }
    let(:topic) { create(:topic) }
    let(:lounge_post) { create(:lounge_post) }
    let(:topic_subscription) do
      create(
        :subscription,
        user: user,
        subscribable: topic,
        created_at: 2.days.ago,
        last_seen_at: 1.day.ago
      )
    end
    let(:lounge_post_subscription) do
      create(
        :subscription,
        user: user,
        subscribable: lounge_post,
        created_at: 2.days.ago,
        last_seen_at: 1.day.ago
      )
    end
    let(:subscriptions) { [ topic_subscription, lounge_post_subscription ] }

    before do
      create(:post, topic: topic, created_at: 2.days.ago)
      create(:post, topic: topic, created_at: 1.hour.ago)
      create(:lounge_reply, lounge_post: lounge_post, created_at: 2.days.ago)
      create(:lounge_reply, lounge_post: lounge_post, created_at: 1.hour.ago)
    end

    it 'returns a map keyed by subscription objects' do
      expect(result.keys).to contain_exactly(topic_subscription, lounge_post_subscription)
    end

    it 'returns unread topic post count for topic subscriptions' do
      expect(result[topic_subscription]).to eq(1)
    end

    it 'returns unread lounge reply count for lounge post subscriptions' do
      expect(result[lounge_post_subscription]).to eq(1)
    end

    context 'with an unsupported subscribable type' do
      let(:unsupported_subscription) do
        Subscription.new(
          user: user,
          subscribable_type: 'User',
          subscribable_id: user.id
        )
      end
      let(:subscriptions) { [ unsupported_subscription ] }

      it 'returns zero' do
        expect(result).to eq(unsupported_subscription => 0)
      end
    end

    context 'when a query does not return a count for a subscription' do
      let(:subscriptions) { [ topic_subscription ] }
      let(:topic_query) { instance_double(Subscriptions::UnreadTopicPostCountsByTopicIdQuery, call: {}) }
      let(:lounge_query) { instance_double(Subscriptions::UnreadLoungeReplyCountsByLoungePostIdQuery, call: {}) }

      before do
        allow(Subscriptions::UnreadTopicPostCountsByTopicIdQuery)
          .to receive(:new)
          .with(subscriptions: [ topic_subscription ])
          .and_return(topic_query)
        allow(Subscriptions::UnreadLoungeReplyCountsByLoungePostIdQuery)
          .to receive(:new)
          .with(subscriptions: [])
          .and_return(lounge_query)
      end

      it 'falls back to zero' do
        expect(result).to eq(topic_subscription => 0)
      end
    end
  end
end
