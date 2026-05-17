# rubocop:disable RSpec/ExampleLength
RSpec.describe Notifications::SubscriptionNotifierService do
  describe '#call' do
    subject(:notify_subscribers) { described_class.new(notifiable: notifiable).call }

    let(:category) { create(:category) }
    let(:actor) { create(:user, username: 'actor') }
    let(:subscriber) { create(:user, username: 'subscriber') }
    let(:topic) { create(:topic, category: category) }
    let(:lounge_post) { create(:lounge_post) }
    let(:subscriber_subscription) { create(:subscription, user: subscriber, subscribable: topic, last_seen_at: 1.hour.ago) }
    let(:actor_subscription) { create(:subscription, user: actor, subscribable: topic, last_seen_at: 1.hour.ago) }
    let(:notifiable) { post_record }
    let(:post_record) { create(:post, topic: topic, user: actor) }
    let(:reply) { create(:lounge_reply, lounge_post: lounge_post, user: actor) }

    before do
      allow(Notifications::Publisher).to receive(:publish_created)
    end

    it 'creates topic subscription notification for subscribers except actor' do
      subscriber_subscription
      actor_subscription

      notify_subscribers

      notification = Notification.find_by!(recipient: subscriber, kind: 'topic_subscription')
      expect(notification.actor).to eq(actor)
      expect(notification.notifiable).to eq(post_record)
      expect(notification.metadata).to include(
        'topic_id' => topic.id,
        'post_id' => post_record.id,
        'unread_count' => 1,
        'actor_username' => 'actor',
        'target_type' => 'forum_post'
      )
      expect(Notification.where(recipient: actor, kind: 'topic_subscription')).to be_empty
      expect(Notifications::Publisher).to have_received(:publish_created).with(notification)
    end

    context 'with a lounge reply' do
      let(:subscriber_subscription) do
        create(:subscription, user: subscriber, subscribable: lounge_post, last_seen_at: 1.hour.ago)
      end
      let(:actor_subscription) { create(:subscription, user: actor, subscribable: lounge_post, last_seen_at: 1.hour.ago) }
      let(:notifiable) { reply }

      it 'creates lounge post subscription notification for subscribers except actor' do
        subscriber_subscription
        actor_subscription

        notify_subscribers

        notification = Notification.find_by!(recipient: subscriber, kind: 'lounge_post_subscription')
        expect(notification.actor).to eq(actor)
        expect(notification.notifiable).to eq(reply)
        expect(notification.metadata).to include(
          'lounge_post_id' => lounge_post.id,
          'lounge_reply_id' => reply.id,
          'unread_count' => 1,
          'actor_username' => 'actor',
          'target_type' => 'lounge_reply'
        )
        expect(Notification.where(recipient: actor, kind: 'lounge_post_subscription')).to be_empty
        expect(Notifications::Publisher).to have_received(:publish_created).with(notification)
      end
    end

    it 'is idempotent' do
      subscriber_subscription

      notify_subscribers
      notify_subscribers

      expect(Notification.where(recipient: subscriber, notifiable: post_record, kind: 'topic_subscription').count).to eq(1)
    end
  end
end
# rubocop:enable RSpec/ExampleLength
