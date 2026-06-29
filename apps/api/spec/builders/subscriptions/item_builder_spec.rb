RSpec.describe Subscriptions::ItemBuilder do
  describe '#call' do
    subject(:result) { described_class.new(subscription: subscription, context: context).call }

    let(:user) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category, title: 'Followed topic') }
    let(:context) { {} }
    let(:subscription) do
      create(:subscription, user: user, subscribable: subscribable, last_seen_at: 1.hour.ago)
    end

    context 'with a topic subscription' do
      let(:subscribable) { topic }
      let(:latest_post) { create(:post, topic: topic, created_at: 5.minutes.ago) }
      let(:expected_item) do
        {
          type: 'Topic',
          id: topic.id,
          title: 'Followed topic',
          excerpt: nil,
          url: "/topics/#{topic.id}/posts",
          subscribed_at: subscription.created_at,
          unread_count: 1,
          last_target_url: "/topics/#{topic.id}/posts?page=1#post-#{latest_post.id}"
        }
      end

      it 'builds Topic item with unread count and last target url' do
        latest_post

        expect(result).to include(expected_item)
      end
    end

    context 'with a lounge post subscription' do
      let(:subscribable) { lounge_post }
      let(:lounge_post) { create(:lounge_post, user: user, body: 'Followed lounge post body') }
      let(:latest_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: 5.minutes.ago) }
      let(:expected_item) do
        {
          type: 'LoungePost',
          id: lounge_post.id,
          title: 'Lounge post by alice',
          excerpt: 'Followed lounge post body',
          url: "/lounge/posts/#{lounge_post.id}",
          subscribed_at: subscription.created_at,
          unread_count: 1,
          last_target_url: "/lounge/posts/#{lounge_post.id}#lounge-reply-#{latest_reply.id}"
        }
      end

      it 'builds LoungePost item without exposing email' do
        latest_reply

        expect(result).to include(expected_item)
        expect(result.values).not_to include('alice@example.com')
      end
    end

    context 'with serialization context' do
      let(:subscribable) { topic }
      let(:context) do
        {
          unread_counts_by_subscription_id: { subscription => 7 },
          last_target_urls_by_subscription_id: { subscription => "/topics/#{topic.id}/posts?page=3#post-99" }
        }
      end

      it 'uses context values for unread count and last target url' do
        expect(result).to include(
          unread_count: 7,
          last_target_url: "/topics/#{topic.id}/posts?page=3#post-99"
        )
      end
    end

    context 'with an unsupported subscribable' do
      let(:subscription) { Subscription.new(user: user, subscribable: category, created_at: Time.current) }

      it 'raises for unsupported subscribable' do
        expect { result }.to raise_error(
          ArgumentError,
          'Unsupported subscribable: Category'
        )
      end
    end
  end
end
