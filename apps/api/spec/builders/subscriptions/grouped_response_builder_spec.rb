# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe Subscriptions::GroupedResponseBuilder do
  describe '#call' do
    let(:user) { create(:user) }
    let(:topic) { create(:topic, title: 'Followed topic') }
    let(:lounge_post) { create(:lounge_post, body: 'Followed lounge post body') }

    it 'groups subscriptions by subscribable type with item response shape' do
      topic_subscription = create(:subscription, user: user, subscribable: topic)
      create(:subscription, user: user, subscribable: lounge_post)

      result = described_class.new(subscriptions: user.subscriptions.includes(:subscribable)).call

      expect(result[:topics].first).to include(
        type: 'Topic',
        id: topic.id,
        title: 'Followed topic',
        excerpt: nil,
        url: "/topics/#{topic.id}/posts",
        subscribed_at: topic_subscription.created_at,
        unread_count: 0,
        last_target_url: "/topics/#{topic.id}/posts"
      )
      expect(result[:lounge_posts].first).to include(type: 'LoungePost')
    end
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
