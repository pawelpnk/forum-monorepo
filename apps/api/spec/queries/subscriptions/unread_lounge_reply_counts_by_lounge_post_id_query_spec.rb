RSpec.describe Subscriptions::UnreadLoungeReplyCountsByLoungePostIdQuery do
  include ActiveSupport::Testing::TimeHelpers

  describe '#call' do
    subject(:result) { described_class.new(subscriptions: subscriptions).call }

    let(:user) { create(:user) }
    let(:lounge_post) { create(:lounge_post, user: user) }
    let(:other_lounge_post) { create(:lounge_post) }

    context 'when subscriptions are empty' do
      let(:subscriptions) { [] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end

    context 'with lounge post subscriptions' do
      let(:other_subscription) do
        create(
          :subscription,
          user: user,
          subscribable: other_lounge_post,
          created_at: 2.days.ago,
          last_seen_at: 1.day.ago
        )
      end
      let(:subscription) do
        create(
          :subscription,
          user: user,
          subscribable: lounge_post,
          created_at: 2.days.ago,
          last_seen_at: 1.day.ago
        )
      end
      let(:subscriptions) { [ subscription, other_subscription ] }

      it 'returns unread reply counts by lounge post id' do
        create(:lounge_reply, lounge_post: lounge_post, created_at: 2.days.ago)
        create(:lounge_reply, lounge_post: lounge_post, created_at: 1.hour.ago)
        create(:lounge_reply, lounge_post: other_lounge_post, created_at: 1.hour.ago)

        expect(result).to eq(
          lounge_post.id => 1,
          other_lounge_post.id => 1
        )
      end
    end

    context 'when last_seen_at is present' do
      let(:subscription) do
        create(
          :subscription,
          user: user,
          subscribable: lounge_post,
          created_at: 3.days.ago,
          last_seen_at: 1.day.ago
        )
      end
      let(:subscriptions) { [ subscription ] }

      it 'uses last_seen_at as the cutoff' do
        create(:lounge_reply, lounge_post: lounge_post, created_at: 2.days.ago)
        create(:lounge_reply, lounge_post: lounge_post, created_at: 1.hour.ago)

        expect(result).to eq(lounge_post.id => 1)
      end
    end

    context 'when last_seen_at is nil' do
      let(:subscription) do
        create(
          :subscription,
          user: user,
          subscribable: lounge_post,
          created_at: 1.day.ago,
          last_seen_at: nil
        )
      end
      let(:subscriptions) { [ subscription ] }

      it 'falls back to subscription created_at as the cutoff' do
        create(:lounge_reply, lounge_post: lounge_post, created_at: 2.days.ago)
        create(:lounge_reply, lounge_post: lounge_post, created_at: 1.hour.ago)

        expect(result).to eq(lounge_post.id => 1)
      end
    end

    context 'when last_seen_at and created_at are nil' do
      let(:current_time) { Time.zone.local(2026, 1, 1, 12, 0, 0) }
      let(:subscription) do
        Subscription.new(
          subscribable: lounge_post,
          subscribable_id: lounge_post.id,
          subscribable_type: 'LoungePost',
          created_at: nil,
          last_seen_at: nil
        )
      end
      let(:subscriptions) { [ subscription ] }

      it 'falls back to Time.current as the cutoff' do
        travel_to(current_time) do
          create(:lounge_reply, lounge_post: lounge_post, created_at: 1.minute.ago)
          create(:lounge_reply, lounge_post: lounge_post, created_at: 1.minute.from_now)

          expect(result).to eq(lounge_post.id => 1)
        end
      end
    end

    context 'with replies at or before the cutoff' do
      let(:cutoff) { 1.day.ago }
      let(:subscription) do
        create(
          :subscription,
          user: user,
          subscribable: lounge_post,
          created_at: 2.days.ago,
          last_seen_at: cutoff
        )
      end
      let(:subscriptions) { [ subscription ] }

      it 'does not count them' do
        create(:lounge_reply, lounge_post: lounge_post, created_at: 2.days.ago)
        create(:lounge_reply, lounge_post: lounge_post, created_at: cutoff)
        create(:lounge_reply, lounge_post: lounge_post, created_at: 1.hour.ago)

        expect(result).to eq(lounge_post.id => 1)
      end
    end
  end
end
