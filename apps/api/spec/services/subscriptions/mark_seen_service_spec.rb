RSpec.describe Subscriptions::MarkSeenService do
  describe '#call' do
    subject(:mark_seen) do
      described_class.new(
        user: user,
        subscribable_type: 'Topic',
        subscribable_id: topic.id,
        last_seen_record_id: last_seen_record_id
      ).call
    end

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:topic) { create(:topic) }
    let(:last_seen_record_id) { nil }

    context 'with a subscription and a last seen record id' do
      let(:subscription) { create(:subscription, user: user, subscribable: topic, last_seen_at: 1.day.ago) }
      let(:post_record) { create(:post, topic: topic) }
      let(:last_seen_record_id) { post_record.id }

      it 'updates last_seen_at and last_seen_record_id when passed' do
        subscription

        mark_seen

        expect(subscription.reload.last_seen_at).to be > 1.minute.ago
        expect(subscription.last_seen_record_id).to eq(post_record.id)
      end
    end

    context 'with an existing last seen record id' do
      let(:subscription) do
        create(
          :subscription,
          user: user,
          subscribable: topic,
          last_seen_at: 1.day.ago,
          last_seen_record_id: 123
        )
      end

      it 'does not overwrite last_seen_record_id when not passed' do
        subscription

        mark_seen

        expect(subscription.reload.last_seen_at).to be > 1.minute.ago
        expect(subscription.last_seen_record_id).to eq(123)
      end
    end

    it 'is idempotent when subscription does not exist' do
      expect do
        mark_seen
      end.not_to change(Subscription, :count)
    end

    context "with another user's subscription" do
      let(:other_subscription) do
        create(
          :subscription,
          user: other_user,
          subscribable: topic,
          last_seen_at: 1.day.ago,
          last_seen_record_id: 123
        )
      end
      let(:last_seen_record_id) { 456 }

      it "only updates current user's subscription" do
        other_subscription

        mark_seen

        expect(other_subscription.reload.last_seen_at).to be < 1.hour.ago
        expect(other_subscription.last_seen_record_id).to eq(123)
      end
    end
  end
end
