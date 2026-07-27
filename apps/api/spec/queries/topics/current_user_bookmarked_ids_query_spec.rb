RSpec.describe Topics::CurrentUserBookmarkedIdsQuery do
  describe '#call' do
    subject(:result) do
      described_class.new(
        topic_ids: topic_ids,
        current_user: current_user
      ).call
    end

    let(:current_user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:bookmarked_topic) { create(:topic) }
    let(:unbookmarked_topic) { create(:topic) }
    let(:other_user_bookmarked_topic) { create(:topic) }
    let(:lounge_post) { create(:lounge_post) }
    let(:topic_ids) { [ bookmarked_topic.id, unbookmarked_topic.id, other_user_bookmarked_topic.id ] }

    before do
      next if current_user.blank? || topic_ids.empty?

      create(:bookmark, user: current_user, bookmarkable: bookmarked_topic)
      create(:bookmark, user: current_user, bookmarkable: lounge_post)
      create(:bookmark, user: other_user, bookmarkable: other_user_bookmarked_topic)
    end

    it 'returns a set of topic ids bookmarked by current user' do
      expect(result).to eq(Set[bookmarked_topic.id])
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
