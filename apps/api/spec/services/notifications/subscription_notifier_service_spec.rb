RSpec.describe Notifications::SubscriptionNotifierService do
  describe '#call' do
    subject(:notify_subscribers) { service.call }

    let(:service) { described_class.new(notifiable: notifiable) }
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
    let(:topic_metadata) do
      {
        'topic_id' => topic.id,
        'post_id' => post_record.id,
        'post_page' => 1,
        'target_url' => "/topics/#{topic.id}/posts?page=1#post-#{post_record.id}",
        'unread_count' => 1,
        'actor_username' => 'actor',
        'target_type' => 'forum_post'
      }
    end
    let(:lounge_post_metadata) do
      {
        'lounge_post_id' => lounge_post.id,
        'lounge_reply_id' => reply.id,
        'unread_count' => 1,
        'actor_username' => 'actor',
        'target_type' => 'lounge_reply'
      }
    end

    before do
      allow(Notifications::Publisher).to receive(:publish_created)
    end

    context 'with a topic post' do
      let(:notification) { Notification.find_by!(recipient: subscriber, kind: 'topic_subscription') }

      before do
        subscriber_subscription
        actor_subscription
        notify_subscribers
      end

      it 'creates notification metadata for subscribers' do
        expect(notification.actor).to eq(actor)
        expect(notification.notifiable).to eq(post_record)
        expect(notification.metadata).to include(topic_metadata)
      end

      it 'does not notify actor' do
        expect(Notification.where(recipient: actor, kind: 'topic_subscription')).to be_empty
      end

      it 'publishes created notification' do
        expect(Notifications::Publisher).to have_received(:publish_created).with(notification)
      end
    end

    context 'with a lounge reply' do
      let(:subscriber_subscription) do
        create(:subscription, user: subscriber, subscribable: lounge_post, last_seen_at: 1.hour.ago)
      end
      let(:actor_subscription) { create(:subscription, user: actor, subscribable: lounge_post, last_seen_at: 1.hour.ago) }
      let(:notifiable) { reply }
      let(:notification) { Notification.find_by!(recipient: subscriber, kind: 'lounge_post_subscription') }

      before do
        subscriber_subscription
        actor_subscription
        notify_subscribers
      end

      it 'creates notification metadata for subscribers' do
        expect(notification.actor).to eq(actor)
        expect(notification.notifiable).to eq(reply)
        expect(notification.metadata).to include(lounge_post_metadata)
      end

      it 'does not notify actor' do
        expect(Notification.where(recipient: actor, kind: 'lounge_post_subscription')).to be_empty
      end

      it 'publishes created notification' do
        expect(Notifications::Publisher).to have_received(:publish_created).with(notification)
      end
    end

    it 'is idempotent' do
      subscriber_subscription

      service.call
      service.call

      expect(Notification.where(recipient: subscriber, notifiable: post_record, kind: 'topic_subscription').count).to eq(1)
    end

    context 'with a subscription metadata builder' do
      let(:metadata_builder) { instance_double(Notifications::SubscriptionMetadataBuilder, call: { source: 'builder' }) }
      let(:notification) { Notification.find_by!(recipient: subscriber, kind: 'topic_subscription') }

      before do
        allow(Notifications::SubscriptionMetadataBuilder).to receive(:new).and_return(metadata_builder)
        subscriber_subscription
        notify_subscribers
      end

      it 'uses subscription metadata builder for notification metadata' do
        expect(Notifications::SubscriptionMetadataBuilder).to have_received(:new).with(notifiable: post_record).once
        expect(metadata_builder).to have_received(:call).with(subscription: subscriber_subscription)
      end

      it 'stores builder metadata' do
        expect(notification.metadata).to include('source' => 'builder')
      end
    end
  end
end
