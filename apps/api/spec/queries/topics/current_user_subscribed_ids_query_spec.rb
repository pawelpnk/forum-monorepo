RSpec.describe Topics::CurrentUserSubscribedIdsQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(
        topic_ids: topic_ids,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:subscribed_topic) { create(:topic) }
    let(:unsubscribed_topic) { create(:topic) }
    let(:other_user_subscribed_topic) { create(:topic) }
    let(:lounge_post) { create(:lounge_post) }
    let(:topic_ids) { [ subscribed_topic.id, unsubscribed_topic.id, other_user_subscribed_topic.id ] }

    before do
      next if current_user.blank? || topic_ids.empty?

      create(:subscription, user: current_user, subscribable: subscribed_topic)
      create(:subscription, user: current_user, subscribable: lounge_post)
      create(:subscription, user: other_user, subscribable: other_user_subscribed_topic)
    end

    it 'returns a set of topic ids subscribed by current user' do
      expect(result).to eq(Set[subscribed_topic.id])
      expect(result).to be_a(Set)
    end

    context 'without current user' do
      let(:current_user) { nil }
      let(:topic_ids) { [ 1 ] }

      it 'returns an empty set' do
        expect(result).to eq(Set.new)
      end
    end

    context 'without topic ids' do
      let(:topic_ids) { [] }

      it 'returns an empty set' do
        expect(result).to eq(Set.new)
      end
    end
  end
end
