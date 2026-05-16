RSpec.describe Bookmark, type: :model do
  describe 'associations' do
    it 'belongs to a user' do
      association = described_class.reflect_on_association(:user)

      expect(association.macro).to eq(:belongs_to)
    end

    it 'belongs to a polymorphic bookmarkable' do
      association = described_class.reflect_on_association(:bookmarkable)

      expect(association.macro).to eq(:belongs_to)
      expect(association.options[:polymorphic]).to be(true)
    end
  end

  describe 'validations' do
    let(:user) { create(:user) }
    let(:topic) { create(:topic) }
    let(:existing_bookmark) { create(:bookmark, user: user, bookmarkable: topic) }

    it 'allows whitelisted bookmarkable types' do
      bookmark = build(:bookmark, user: user, bookmarkable: topic)

      expect(bookmark).to be_valid
    end

    it 'rejects unsupported bookmarkable types' do
      bookmark = build(:bookmark, user: user, bookmarkable: topic)
      bookmark.bookmarkable_type = 'User'

      expect(bookmark).not_to be_valid
      expect(bookmark.errors[:bookmarkable_type]).to be_present
    end

    it 'prevents duplicate bookmarks for the same user and item' do
      existing_bookmark
      duplicate = build(:bookmark, user: user, bookmarkable: topic)

      expect(duplicate).not_to be_valid
      expect(duplicate.errors[:user_id]).to be_present
    end
  end

  describe '.find_bookmarkable!' do
    let(:topic) { create(:topic) }

    it 'finds allowed bookmarkable records' do
      expect(described_class.find_bookmarkable!('Topic', topic.id)).to eq(topic)
    end

    it 'raises not found for unsupported types without constantizing them' do
      expect { described_class.find_bookmarkable!('User', topic.id) }
        .to raise_error(ActiveRecord::RecordNotFound, /Unknown bookmarkable User/)
    end
  end

  describe '.limit_reached?' do
    let(:user) { create(:user) }
    let(:topic) { create(:topic) }
    let(:topic_bookmark) { create(:bookmark, user: user, bookmarkable: topic) }
    let(:topic_limit_bookmarks) do
      described_class::LIMITS.fetch('Topic').times.map do |index|
        topic = create(:topic, title: "Bookmarked topic #{index}")

        create(:bookmark, user: user, bookmarkable: topic)
      end
    end

    it 'returns false below the per-type limit' do
      topic_bookmark

      expect(described_class.limit_reached?(user, 'Topic')).to be(false)
    end

    it 'returns true at the per-type limit' do
      topic_limit_bookmarks

      expect(described_class.limit_reached?(user, 'Topic')).to be(true)
    end
  end
end
