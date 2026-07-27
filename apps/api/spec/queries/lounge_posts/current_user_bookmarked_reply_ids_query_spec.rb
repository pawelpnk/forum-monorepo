RSpec.describe LoungePosts::CurrentUserBookmarkedReplyIdsQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(
        reply_ids: reply_ids,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:bookmarked_reply) { create(:lounge_reply) }
    let(:unbookmarked_reply) { create(:lounge_reply) }
    let(:other_user_bookmarked_reply) { create(:lounge_reply) }
    let(:lounge_post) { create(:lounge_post) }
    let(:reply_ids) do
      [
        bookmarked_reply.id,
        unbookmarked_reply.id,
        other_user_bookmarked_reply.id
      ]
    end

    before do
      next if current_user.blank? || reply_ids.empty?

      create(:bookmark, user: current_user, bookmarkable: bookmarked_reply)
      create(:bookmark, user: current_user, bookmarkable: lounge_post)
      create(:bookmark, user: other_user, bookmarkable: other_user_bookmarked_reply)
    end

    it 'returns true by reply id only for lounge replies bookmarked by current user' do
      expect(result).to eq(bookmarked_reply.id => true)
    end

    context 'without current user' do
      let(:current_user) { nil }
      let(:reply_ids) { [ 1 ] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end

    context 'without reply ids' do
      let(:reply_ids) { [] }

      it 'returns an empty hash' do
        expect(result).to eq({})
      end
    end
  end
end
