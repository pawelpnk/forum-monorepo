RSpec.describe Subscription, type: :model do
  describe 'associations' do
    it 'belongs to a user' do
      association = described_class.reflect_on_association(:user)

      expect(association.macro).to eq(:belongs_to)
    end

    it 'belongs to a polymorphic subscribable' do
      association = described_class.reflect_on_association(:subscribable)

      expect(association.macro).to eq(:belongs_to)
      expect(association.options[:polymorphic]).to be(true)
    end
  end

  describe 'validations' do
    let(:user) { create(:user) }
    let(:topic) { create(:topic) }
    let(:existing_subscription) { create(:subscription, user: user, subscribable: topic) }

    it 'allows whitelisted subscribable types' do
      subscription = build(:subscription, user: user, subscribable: topic)

      expect(subscription).to be_valid
    end

    it 'rejects unsupported subscribable types' do
      subscription = build(:subscription, user: user, subscribable: topic)
      subscription.subscribable_type = 'Post'

      expect(subscription).not_to be_valid
      expect(subscription.errors[:subscribable_type]).to be_present
    end

    it 'prevents duplicate subscriptions for the same user and item' do
      existing_subscription
      duplicate = build(:subscription, user: user, subscribable: topic)

      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:user_id]).to be_present
    end
  end

  describe '.find_subscribable!' do
    let(:topic) { create(:topic) }

    it 'finds allowed subscribable records' do
      expect(described_class.find_subscribable!('Topic', topic.id)).to eq(topic)
    end

    it 'raises not found for unsupported types without constantizing them' do
      expect { described_class.find_subscribable!('Post', topic.id) }
        .to raise_error(ActiveRecord::RecordNotFound, /Unknown subscribable Post/)
    end
  end

  describe '.limit_reached?' do
    let(:user) { create(:user) }
    let(:topic) { create(:topic) }
    let(:topic_subscription) { create(:subscription, user: user, subscribable: topic) }
    let(:topic_limit_subscriptions) do
      described_class::LIMITS.fetch('Topic').times.map do |index|
        topic = create(:topic, title: "Followed topic #{index}")

        create(:subscription, user: user, subscribable: topic)
      end
    end

    it 'returns false below the per-type limit' do
      topic_subscription

      expect(described_class.limit_reached?(user, 'Topic')).to be(false)
    end

    it 'returns true at the per-type limit' do
      topic_limit_subscriptions

      expect(described_class.limit_reached?(user, 'Topic')).to be(true)
    end
  end

  describe '#unread_count' do
    let(:topic) { create(:topic) }
    let(:lounge_post) { create(:lounge_post) }
    let(:subscription) { create(:subscription, subscribable: topic, last_seen_at: 1.hour.ago) }
    let(:lounge_subscription) { create(:subscription, subscribable: lounge_post, last_seen_at: 1.hour.ago) }
    let(:old_post) { create(:post, topic: topic, created_at: 2.hours.ago) }
    let(:new_post) { create(:post, topic: topic, created_at: 5.minutes.ago) }
    let(:old_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: 2.hours.ago) }
    let(:new_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: 5.minutes.ago) }

    it 'counts topic posts created after last_seen_at' do
      old_post
      new_post

      expect(subscription.unread_count).to eq(1)
    end

    it 'counts lounge replies created after last_seen_at' do
      old_reply
      new_reply

      expect(lounge_subscription.unread_count).to eq(1)
    end
  end

  describe '#last_target_url' do
    let(:topic) { create(:topic) }
    let(:lounge_post) { create(:lounge_post) }
    let(:subscription) { create(:subscription, subscribable: topic) }
    let(:lounge_subscription) { create(:subscription, subscribable: lounge_post) }
    let(:old_post) { create(:post, topic: topic, created_at: 2.hours.ago) }
    let(:latest_post) { create(:post, topic: topic, created_at: 5.minutes.ago) }
    let(:old_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: 2.hours.ago) }
    let(:latest_reply) { create(:lounge_reply, lounge_post: lounge_post, created_at: 5.minutes.ago) }

    it 'points topic subscriptions at the newest post' do
      old_post
      latest_post

      expect(subscription.last_target_url).to eq("/topics/#{topic.id}/posts#post-#{latest_post.id}")
    end

    it 'falls back to the topic posts URL when no posts exist' do
      expect(subscription.last_target_url).to eq("/topics/#{topic.id}/posts")
    end

    it 'points lounge subscriptions at the newest reply' do
      old_reply
      latest_reply

      expect(lounge_subscription.last_target_url).to eq("/lounge#lounge-reply-#{latest_reply.id}")
    end

    it 'falls back to the lounge post URL when no replies exist' do
      expect(lounge_subscription.last_target_url).to eq("/lounge#lounge-post-#{lounge_post.id}")
    end
  end
end
