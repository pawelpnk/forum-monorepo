RSpec.describe Posts::CurrentUserReactionsQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(
        post_ids: post_ids,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:reacted_post) { create(:post) }
    let(:unreacted_post) { create(:post) }
    let(:other_user_reacted_post) { create(:post) }
    let(:lounge_post) { create(:lounge_post) }
    let(:post_ids) { [ reacted_post.id, unreacted_post.id, other_user_reacted_post.id ] }

    before do
      next if current_user.blank? || post_ids.empty?

      create(:reaction, reactable: reacted_post, user: current_user, kind: 'like')
      create(:reaction, reactable: other_user_reacted_post, user: other_user, kind: 'dislike')
      create(:reaction, reactable: lounge_post, user: current_user, kind: 'dislike')
    end

    it 'returns reactions by post id for current user' do
      expect(result).to eq(reacted_post.id => 'like')
    end

    context 'without current user' do
      let(:current_user) { nil }
      let(:post_ids) { [ 1 ] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end

    context 'without post ids' do
      let(:post_ids) { [] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end
  end
end
