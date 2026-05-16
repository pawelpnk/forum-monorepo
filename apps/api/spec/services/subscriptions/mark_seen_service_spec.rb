# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe Subscriptions::MarkSeenService do
  describe '#call' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:topic) { create(:topic) }

    it 'updates last_seen_at and last_seen_record_id when passed' do
      subscription = create(:subscription, user: user, subscribable: topic, last_seen_at: 1.day.ago)
      post_record = create(:post, topic: topic)

      described_class.new(
        user: user,
        subscribable_type: 'Topic',
        subscribable_id: topic.id,
        last_seen_record_id: post_record.id
      ).call

      expect(subscription.reload.last_seen_at).to be > 1.minute.ago
      expect(subscription.last_seen_record_id).to eq(post_record.id)
    end

    it 'does not overwrite last_seen_record_id when not passed' do
      subscription = create(
        :subscription,
        user: user,
        subscribable: topic,
        last_seen_at: 1.day.ago,
        last_seen_record_id: 123
      )

      described_class.new(
        user: user,
        subscribable_type: 'Topic',
        subscribable_id: topic.id
      ).call

      expect(subscription.reload.last_seen_at).to be > 1.minute.ago
      expect(subscription.last_seen_record_id).to eq(123)
    end

    it 'is idempotent when subscription does not exist' do
      expect do
        described_class.new(
          user: user,
          subscribable_type: 'Topic',
          subscribable_id: topic.id
        ).call
      end.not_to change(Subscription, :count)
    end

    it "only updates current user's subscription" do
      other_subscription = create(
        :subscription,
        user: other_user,
        subscribable: topic,
        last_seen_at: 1.day.ago,
        last_seen_record_id: 123
      )

      described_class.new(
        user: user,
        subscribable_type: 'Topic',
        subscribable_id: topic.id,
        last_seen_record_id: 456
      ).call

      expect(other_subscription.reload.last_seen_at).to be < 1.hour.ago
      expect(other_subscription.last_seen_record_id).to eq(123)
    end
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
