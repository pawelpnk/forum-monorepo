RSpec.describe Subscriptions::GroupedResponseBuilder do
  describe '#call' do
    subject(:result) { described_class.new(subscriptions: subscriptions, current_user: current_user).call }

    let(:user) { create(:user) }
    let(:current_user) { user }
    let(:topic) { create(:topic, title: 'Followed topic') }
    let(:lounge_post) { create(:lounge_post, body: 'Followed lounge post body') }
    let(:topic_subscription) { create(:subscription, user: user, subscribable: topic) }
    let(:lounge_post_subscription) { create(:subscription, user: user, subscribable: lounge_post) }
    let(:subscriptions) do
      topic_subscription
      lounge_post_subscription

      user.subscriptions.includes(:subscribable)
    end
    let(:expected_topic_item) do
      {
        type: 'Topic',
        id: topic.id,
        title: 'Followed topic',
        excerpt: nil,
        url: "/topics/#{topic.id}/posts",
        subscribed_at: topic_subscription.created_at,
        unread_count: 0,
        last_target_url: "/topics/#{topic.id}/posts"
      }
    end

    it 'groups subscriptions by subscribable type with item response shape' do
      expect(result[:topics].first).to include(expected_topic_item)
      expect(result[:lounge_posts].first).to include(type: 'LoungePost')
    end
  end
end
