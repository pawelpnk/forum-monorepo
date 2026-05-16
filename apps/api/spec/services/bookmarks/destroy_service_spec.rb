# rubocop:disable RSpec/ExampleLength
RSpec.describe Bookmarks::DestroyService do
  describe '#call' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:topic) { create(:topic) }

    it 'destroys existing bookmark' do
      create(:bookmark, user: user, bookmarkable: topic)

      expect do
        described_class.new(
          user: user,
          bookmarkable_type: 'Topic',
          bookmarkable_id: topic.id
        ).call
      end.to change(Bookmark, :count).by(-1)
    end

    it 'is idempotent when bookmark does not exist' do
      expect do
        described_class.new(
          user: user,
          bookmarkable_type: 'Topic',
          bookmarkable_id: topic.id
        ).call
      end.not_to change(Bookmark, :count)
    end

    it "only destroys current user's bookmark" do
      other_bookmark = create(:bookmark, user: other_user, bookmarkable: topic)

      expect do
        described_class.new(
          user: user,
          bookmarkable_type: 'Topic',
          bookmarkable_id: topic.id
        ).call
      end.not_to change(Bookmark, :count)

      expect(other_bookmark.reload).to be_present
    end
  end
end
# rubocop:enable RSpec/ExampleLength
