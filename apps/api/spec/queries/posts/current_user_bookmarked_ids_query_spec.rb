RSpec.describe Posts::CurrentUserBookmarkedIdsQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(
        post_ids: post_ids,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:bookmarked_post) { create(:post) }
    let(:unbookmarked_post) { create(:post) }
    let(:other_user_bookmarked_post) { create(:post) }
    let(:topic) { create(:topic) }
    let(:post_ids) { [ bookmarked_post.id, unbookmarked_post.id, other_user_bookmarked_post.id ] }

    before do
      next if current_user.blank? || post_ids.empty?

      create(:bookmark, user: current_user, bookmarkable: bookmarked_post)
      create(:bookmark, user: current_user, bookmarkable: topic)
      create(:bookmark, user: other_user, bookmarkable: other_user_bookmarked_post)
    end

    it 'returns a set of post ids bookmarked by current user' do
      expect(result).to eq(Set[bookmarked_post.id])
      expect(result).to be_a(Set)
    end

    context 'without current user' do
      let(:current_user) { nil }
      let(:post_ids) { [ 1 ] }

      it 'returns an empty set' do
        expect(result).to eq(Set.new)
      end
    end

    context 'without post ids' do
      let(:post_ids) { [] }

      it 'returns an empty set' do
        expect(result).to eq(Set.new)
      end
    end
  end
end
