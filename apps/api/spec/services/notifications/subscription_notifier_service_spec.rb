# rubocop:disable RSpec/ExampleLength
RSpec.describe Notifications::SubscriptionNotifierService do
  describe '#call' do
    let(:category) { create(:category) }
    let(:actor) { create(:user, username: 'actor') }
    let(:subscriber) { create(:user, username: 'subscriber') }
    let(:topic) { create(:topic, category: category) }
    let(:lounge_post) { create(:lounge_post) }

    before do
      allow(Notifications::Publisher).to receive(:publish_created)
    end

    it 'creates topic subscription notification for subscribers except actor' do
      create(:subscription, user: subscriber, subscribable: topic, last_seen_at: 1.hour.ago)
      create(:subscription, user: actor, subscribable: topic, last_seen_at: 1.hour.ago)
      post = create(:post, topic: topic, user: actor)

      described_class.new(notifiable: post).call

      notification = Notification.find_by!(recipient: subscriber, kind: 'topic_subscription')
      expect(notification.actor).to eq(actor)
      expect(notification.notifiable).to eq(post)
      expect(notification.metadata).to include(
        'topic_id' => topic.id,
        'post_id' => post.id,
        'unread_count' => 1,
        'actor_username' => 'actor',
        'target_type' => 'forum_post'
      )
      expect(Notification.where(recipient: actor, kind: 'topic_subscription')).to be_empty
      expect(Notifications::Publisher).to have_received(:publish_created).with(notification)
    end

    it 'creates lounge post subscription notification for subscribers except actor' do
      create(:subscription, user: subscriber, subscribable: lounge_post, last_seen_at: 1.hour.ago)
      create(:subscription, user: actor, subscribable: lounge_post, last_seen_at: 1.hour.ago)
      reply = create(:lounge_reply, lounge_post: lounge_post, user: actor)

      described_class.new(notifiable: reply).call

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

    it 'is idempotent' do
      create(:subscription, user: subscriber, subscribable: topic, last_seen_at: 1.hour.ago)
      post = create(:post, topic: topic, user: actor)

      described_class.new(notifiable: post).call
      described_class.new(notifiable: post).call

      expect(Notification.where(recipient: subscriber, notifiable: post, kind: 'topic_subscription').count).to eq(1)
    end
  end
end
# rubocop:enable RSpec/ExampleLength
