RSpec.describe Subscriptions::IndexSerializationContextBuilder do
  describe '#call' do
    subject(:result) do
      described_class.new(
        subscriptions: subscriptions,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:topic_author) { create(:user) }
    let(:lounge_author) { create(:user) }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category, user: topic_author) }
    let(:lounge_post) { create(:lounge_post, user: lounge_author) }

    let(:topic_subscription) do
      create(
        :subscription,
        user: current_user,
        subscribable: topic,
        created_at: 2.days.ago,
        last_seen_at: 1.day.ago
      )
    end

    let(:lounge_post_subscription) do
      create(
        :subscription,
        user: current_user,
        subscribable: lounge_post,
        created_at: 2.days.ago,
        last_seen_at: 1.day.ago
      )
    end

    let(:subscriptions) { [ topic_subscription, lounge_post_subscription ] }

    context 'with targets' do
      let(:old_topic_post) do
        create(
          :post,
          topic: topic,
          user: topic_author,
          created_at: 2.days.ago
        )
      end

      let(:latest_topic_post) do
        create(
          :post,
          topic: topic,
          user: topic_author,
          created_at: 1.hour.ago
        )
      end

      let(:old_lounge_reply) do
        create(
          :lounge_reply,
          lounge_post: lounge_post,
          user: lounge_author,
          created_at: 2.days.ago
        )
      end

      let(:latest_lounge_reply) do
        create(
          :lounge_reply,
          lounge_post: lounge_post,
          user: lounge_author,
          created_at: 1.hour.ago
        )
      end

      before do
        old_topic_post
        latest_topic_post
        old_lounge_reply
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

      it 'builds unread counts by subscription' do
        expect(result[:unread_counts_by_subscription_id]).to eq(
          topic_subscription => 1,
          lounge_post_subscription => 1
        )
      end

      it 'builds last target urls by subscription' do
        expect(result[:last_target_urls_by_subscription_id]).to eq(
          topic_subscription => "/topics/#{topic.id}/posts?page=1#post-#{latest_topic_post.id}",
          lounge_post_subscription => "/lounge/posts/#{lounge_post.id}#lounge-reply-#{latest_lounge_reply.id}"
        )
      end
    end

    context 'without targets' do
      it 'returns zero unread counts' do
        expect(result[:unread_counts_by_subscription_id]).to eq(
          topic_subscription => 0,
          lounge_post_subscription => 0
        )
      end

      it 'falls back to subscribable urls' do
        expect(result[:last_target_urls_by_subscription_id]).to eq(
          topic_subscription => "/topics/#{topic.id}/posts",
          lounge_post_subscription => "/lounge/posts/#{lounge_post.id}"
        )
      end
    end

    context 'without subscriptions' do
      let(:subscriptions) { [] }

      it 'returns empty unread counts' do
        expect(result[:unread_counts_by_subscription_id]).to eq({})
      end

      it 'returns empty last target urls' do
        expect(result[:last_target_urls_by_subscription_id]).to eq({})
      end
    end
  end
end
