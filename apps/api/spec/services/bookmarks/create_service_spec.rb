# rubocop:disable RSpec/ExampleLength, RSpec/MultipleExpectations
RSpec.describe Bookmarks::CreateService do
  describe '#call' do
    let(:user) { create(:user) }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category) }
    let(:bookmark_limit_records) do
      create_list(:topic, 20, category: category).map do |saved_topic|
        create(:bookmark, user: user, bookmarkable: saved_topic)
      end
    end

    it 'creates bookmark and returns created status' do
      result = nil

      expect do
        result = described_class.new(
          user: user,
          bookmarkable_type: 'Topic',
          bookmarkable_id: topic.id
        ).call
      end.to change(Bookmark, :count).by(1)

      expect(result.bookmark).to eq(user.bookmarks.find_by!(bookmarkable: topic))
      expect(result.status).to eq(:created)
    end

    it 'returns ok status for existing bookmark without duplicating' do
      bookmark = create(:bookmark, user: user, bookmarkable: topic)

      expect do
        result = described_class.new(
          user: user,
          bookmarkable_type: 'Topic',
          bookmarkable_id: topic.id
        ).call

        expect(result.bookmark).to eq(bookmark)
        expect(result.status).to eq(:ok)
      end.not_to change(Bookmark, :count)
    end

    it 'enforces bookmark limit' do
      bookmark_limit_records

      expect do
        described_class.new(
          user: user,
          bookmarkable_type: 'Topic',
          bookmarkable_id: topic.id
        ).call
      end.to raise_error(ForbiddenError, 'Bookmark limit reached')

      expect(user.bookmarks.count).to eq(20)
    end
  end
end
# rubocop:enable RSpec/ExampleLength, RSpec/MultipleExpectations
