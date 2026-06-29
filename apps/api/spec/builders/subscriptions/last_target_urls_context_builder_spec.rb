RSpec.describe Subscriptions::LastTargetUrlsContextBuilder do
  describe '#call' do
    subject(:result) { described_class.new(subscriptions: subscriptions).call }

    let(:user) { create(:user) }
    let(:topic) { create(:topic, user: user) }
    let(:lounge_post) { create(:lounge_post, user: user) }
    let(:topic_subscription) do
      create(:subscription, user: user, subscribable: topic)
    end
    let(:lounge_post_subscription) do
      create(:subscription, user: user, subscribable: lounge_post)
    end
    let(:subscriptions) { [ topic_subscription, lounge_post_subscription ] }

    it 'returns a map keyed by subscription objects' do
      expect(result.keys).to contain_exactly(topic_subscription, lounge_post_subscription)
    end

    context 'when latest targets exist' do
      let(:latest_topic_post) { create(:post, topic: topic, created_at: 1.hour.ago) }
      let(:latest_lounge_reply) do
        create(:lounge_reply, lounge_post: lounge_post, created_at: 1.hour.ago)
      end

      before do
        create(:post, topic: topic, created_at: 2.days.ago)
        latest_topic_post
        create(:lounge_reply, lounge_post: lounge_post, created_at: 2.days.ago)
        latest_lounge_reply

        allow(Posts::TargetUrlBuilder)
          .to receive(:new)
          .with(post: latest_topic_post)
          .and_return(
            instance_double(
              Posts::TargetUrlBuilder,
              call: "/topics/#{topic.id}/posts?page=1#post-#{latest_topic_post.id}"
            )
          )
      end

      it 'returns the latest post URL for topic subscriptions' do
        expect(result[topic_subscription]).to eq(
          "/topics/#{topic.id}/posts?page=1#post-#{latest_topic_post.id}"
        )
      end

      it 'returns the latest lounge reply URL for lounge post subscriptions' do
        expect(result[lounge_post_subscription]).to eq(
          "/lounge/posts/#{lounge_post.id}#lounge-reply-#{latest_lounge_reply.id}"
        )
      end
    end

    context 'when latest targets do not exist' do
      it 'returns the fallback topic URL' do
        expect(result[topic_subscription]).to eq("/topics/#{topic.id}/posts")
      end

      it 'returns the fallback lounge post URL' do
        expect(result[lounge_post_subscription]).to eq("/lounge/posts/#{lounge_post.id}")
      end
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

      it 'returns nil' do
        expect(result).to eq(unsupported_subscription => nil)
      end
    end
  end
end
