RSpec.describe Subscriptions::LastTargetUrlBuilder do
  subject(:result) { described_class.new(subscription: subscription).call }

  let(:timestamp) { Time.zone.parse('2026-05-17 10:00:00') }
  let(:user) { create(:user) }

  context 'with a topic subscription' do
    let(:topic) { create(:topic, user: user) }
    let(:subscription) { create(:subscription, user: user, subscribable: topic) }

    context 'when the topic has posts' do
      let(:old_post) { create(:post, topic: topic, created_at: timestamp - 1.hour) }
      let(:first_same_time_post) { create(:post, topic: topic, created_at: timestamp) }
      let(:latest_post) { create(:post, topic: topic, created_at: timestamp) }

      it 'returns the URL for the latest post ordered by created_at desc and id desc' do
        old_post
        first_same_time_post
        latest_post

        expect(result).to eq("/topics/#{topic.id}/posts?page=1#post-#{latest_post.id}")
      end
    end

    context 'when the topic has no posts' do
      it 'returns the topic posts URL' do
        expect(result).to eq("/topics/#{topic.id}/posts")
      end
    end
  end

  context 'with a lounge post subscription' do
    let(:lounge_post) { create(:lounge_post, user: user) }
    let(:subscription) { create(:subscription, user: user, subscribable: lounge_post) }

    context 'when the lounge post has replies' do
      let(:old_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: timestamp - 1.hour) }
      let(:first_same_time_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: timestamp) }
      let(:latest_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: timestamp) }

      it 'returns the URL for the latest reply ordered by created_at desc and id desc' do
        old_reply
        first_same_time_reply
        latest_reply

        expect(result).to eq("/lounge/posts/#{lounge_post.id}#lounge-reply-#{latest_reply.id}")
      end
    end

    context 'when the lounge post has no replies' do
      it 'returns the lounge post URL' do
        expect(result).to eq("/lounge/posts/#{lounge_post.id}")
      end
    end
  end

  context 'with an unsupported subscribable' do
    let(:category) { create(:category) }
    let(:subscription) { Subscription.new(user: user, subscribable: category) }

    it 'raises a clear error' do
      expect { result }.to raise_error(
        ArgumentError,
        'Unsupported subscribable: Category'
      )
    end
  end

  context 'with nil subscribable' do
    let(:subscription) { Subscription.new(user: user) }

    it 'raises a clear error' do
      expect { result }.to raise_error(
        ArgumentError,
        'Unsupported subscribable: NilClass'
      )
    end
  end
end
