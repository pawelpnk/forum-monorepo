RSpec.describe LoungePosts::CurrentUserSubscribedIdsQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(
        lounge_post_ids: lounge_post_ids,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:subscribed_lounge_post) { create(:lounge_post) }
    let(:unsubscribed_lounge_post) { create(:lounge_post) }
    let(:other_user_subscribed_lounge_post) { create(:lounge_post) }
    let(:topic) { create(:topic) }
    let(:lounge_post_ids) do
      [
        subscribed_lounge_post.id,
        unsubscribed_lounge_post.id,
        other_user_subscribed_lounge_post.id
      ]
    end

    before do
      next if current_user.blank? || lounge_post_ids.empty?

      create(:subscription, user: current_user, subscribable: subscribed_lounge_post)
      create(:subscription, user: current_user, subscribable: topic)
      create(:subscription, user: other_user, subscribable: other_user_subscribed_lounge_post)
    end

    it 'returns true by lounge post id only for lounge posts subscribed by current user' do
      expect(result).to eq(subscribed_lounge_post.id => true)
    end

    context 'without current user' do
      let(:current_user) { nil }
      let(:lounge_post_ids) { [ 1 ] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end

    context 'without lounge post ids' do
      let(:lounge_post_ids) { [] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end
  end
end
