RSpec.describe Notifications::SubscriptionMetadataBuilder do
  describe '#call' do
    subject(:metadata) { builder.call(subscription: subscription) }

    let(:builder) { described_class.new(notifiable: notifiable) }
    let(:actor) { create(:user, username: 'actor') }
    let(:subscriber) { create(:user) }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category) }
    let(:post_record) { create(:post, topic: topic, user: actor) }
    let(:lounge_post) { create(:lounge_post) }
    let(:lounge_reply) { create(:lounge_reply, lounge_post: lounge_post, user: actor) }
    let(:subscription) { create(:subscription, user: subscriber, subscribable: topic, last_seen_at: 1.hour.ago) }
    let(:notifiable) { post_record }
    let(:forum_post_metadata) do
      {
        topic_id: topic.id,
        post_id: post_record.id,
        post_page: 1,
        target_url: "/topics/#{topic.id}/posts?page=1#post-#{post_record.id}",
        unread_count: 1,
        actor_username: 'actor',
        target_type: 'forum_post'
      }
    end
    let(:read_subscription) do
      create(
        :subscription,
        user: create(:user),
        subscribable: topic,
        last_seen_at: 1.hour.from_now
      )
    end

    context 'with a forum post' do
      it 'builds Post metadata' do
        expect(metadata).to eq(forum_post_metadata)
      end
    end

    context 'with a forum post on the second page' do
      let(:previous_posts) { create_list(:post, 20, topic: topic, user: actor) }
      let(:notifiable) do
        previous_posts
        create(:post, topic: topic, user: actor)
      end

      it 'calculates post page and target URL' do
        expect(metadata).to include(
          post_page: 2,
          target_url: "/topics/#{topic.id}/posts?page=2#post-#{notifiable.id}"
        )
      end
    end

    context 'with a lounge reply' do
      let(:notifiable) { lounge_reply }
      let(:subscription) do
        create(:subscription, user: subscriber, subscribable: lounge_post, last_seen_at: 1.hour.ago)
      end

      it 'builds LoungeReply metadata' do
        expect(metadata).to eq(
          lounge_post_id: lounge_post.id,
          lounge_reply_id: lounge_reply.id,
          unread_count: 1,
          actor_username: 'actor',
          target_type: 'lounge_reply'
        )
      end
    end

    context 'with another actor' do
      let(:actor) { create(:user, username: 'subscription_actor') }

      it 'uses actor username from notifiable user' do
        expect(metadata[:actor_username]).to eq('subscription_actor')
      end
    end

    it 'uses unread_count from the passed subscription' do
      expect(metadata[:unread_count]).to eq(subscription.unread_count)
    end

    it 'uses unread_count from an unread subscription' do
      expect(builder.call(subscription: subscription)[:unread_count]).to eq(1)
    end

    it 'uses unread_count from a read subscription' do
      expect(builder.call(subscription: read_subscription)[:unread_count]).to eq(0)
    end
  end
end
