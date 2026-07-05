RSpec.describe Bookmarks::CreateValidator do
  describe '#call' do
    subject(:result) do
      described_class.new(
        user: user,
        bookmark: bookmark
      ).call
    end

    let(:user) { create(:user) }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category) }

    context 'with an existing bookmark when the limit is reached' do
      let(:bookmark) { create(:bookmark, user: user, bookmarkable: topic) }

      before do
        create_list(:topic, Bookmark::LIMITS.fetch('Topic') - 1, category: category).each do |saved_topic|
          create(:bookmark, user: user, bookmarkable: saved_topic)
        end
      end

      it 'does not raise' do
        expect { result }.not_to raise_error
      end
    end

    context 'with a new bookmark when the limit is not reached' do
      let(:bookmark) { user.bookmarks.build(bookmarkable: topic) }

      it 'does not raise' do
        expect { result }.not_to raise_error
      end
    end

    context 'with a new bookmark when the limit is reached' do
      let(:bookmark) { user.bookmarks.build(bookmarkable: topic) }

      before do
        create_list(:topic, Bookmark::LIMITS.fetch('Topic'), category: category).each do |saved_topic|
          create(:bookmark, user: user, bookmarkable: saved_topic)
        end
      end

      it 'raises a forbidden error' do
        expect { result }.to raise_error(ForbiddenError, 'Bookmark limit reached')
      end
    end
  end
end
