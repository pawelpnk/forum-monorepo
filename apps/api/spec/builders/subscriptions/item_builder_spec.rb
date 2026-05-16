# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe Subscriptions::ItemBuilder do
  describe '#call' do
    let(:user) { create(:user, username: 'alice', email: 'alice@example.com') }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category, title: 'Followed topic') }

    it 'builds Topic item with unread count and last target url' do
      subscription = create(:subscription, user: user, subscribable: topic, last_seen_at: 1.hour.ago)
      latest_post = create(:post, topic: topic, created_at: 5.minutes.ago)

      result = described_class.new(subscription: subscription).call

      expect(result).to include(
        type: 'Topic',
        id: topic.id,
        title: 'Followed topic',
        excerpt: nil,
        url: "/topics/#{topic.id}/posts",
        subscribed_at: subscription.created_at,
        unread_count: 1,
        last_target_url: "/topics/#{topic.id}/posts#post-#{latest_post.id}"
      )
    end

    it 'builds LoungePost item without exposing email' do
      lounge_post = create(:lounge_post, user: user, body: 'Followed lounge post body')
      subscription = create(:subscription, user: user, subscribable: lounge_post, last_seen_at: 1.hour.ago)
      latest_reply = create(:lounge_reply, lounge_post: lounge_post, created_at: 5.minutes.ago)

      result = described_class.new(subscription: subscription).call

      expect(result).to include(
        type: 'LoungePost',
        id: lounge_post.id,
        title: 'Lounge post by alice',
        excerpt: 'Followed lounge post body',
        url: "/lounge#lounge-post-#{lounge_post.id}",
        subscribed_at: subscription.created_at,
        unread_count: 1,
        last_target_url: "/lounge#lounge-reply-#{latest_reply.id}"
      )
      expect(result.values).not_to include('alice@example.com')
    end

    it 'raises for unsupported subscribable' do
      subscription = Subscription.new(user: user, subscribable: category, created_at: Time.current)

      expect { described_class.new(subscription: subscription).call }.to raise_error(
        ArgumentError,
        'Unsupported subscribable: Category'
      )
    end
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
