RSpec.describe Bookmarks::DestroyService do
  describe '#call' do
    subject(:destroy_bookmark) do
      described_class.new(
        user: user,
        bookmarkable_type: bookmarkable_type,
        bookmarkable_id: bookmarkable_id
      ).call
    end

    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:topic) { create(:topic) }
    let(:bookmarkable_type) { 'Topic' }
    let(:bookmarkable_id) { topic.id }
    let(:bookmark) { create(:bookmark, user: user, bookmarkable: topic) }
    let(:other_bookmark) { create(:bookmark, user: other_user, bookmarkable: topic) }

    it 'destroys existing bookmark' do
      bookmark

      expect do
        destroy_bookmark
      end.to change(Bookmark, :count).by(-1)
    end

    it 'is idempotent when bookmark does not exist' do
      expect do
        destroy_bookmark
      end.not_to change(Bookmark, :count)
    end

    it "only destroys current user's bookmark" do
      other_bookmark

      expect do
        destroy_bookmark
      end.not_to change(Bookmark, :count)

      expect(other_bookmark.reload).to be_present
    end
  end
end
