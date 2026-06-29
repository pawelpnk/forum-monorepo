RSpec.describe LoungePosts::CurrentUserBookmarkedIdsQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(
        lounge_post_ids: lounge_post_ids,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:bookmarked_lounge_post) { create(:lounge_post) }
    let(:unbookmarked_lounge_post) { create(:lounge_post) }
    let(:other_user_bookmarked_lounge_post) { create(:lounge_post) }
    let(:topic) { create(:topic) }
    let(:lounge_post_ids) do
      [
        bookmarked_lounge_post.id,
        unbookmarked_lounge_post.id,
        other_user_bookmarked_lounge_post.id
      ]
    end

    before do
      next if current_user.blank? || lounge_post_ids.empty?

      create(:bookmark, user: current_user, bookmarkable: bookmarked_lounge_post)
      create(:bookmark, user: current_user, bookmarkable: topic)
      create(:bookmark, user: other_user, bookmarkable: other_user_bookmarked_lounge_post)
    end

    it 'returns true by lounge post id only for lounge posts bookmarked by current user' do
      expect(result).to eq(bookmarked_lounge_post.id => true)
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
