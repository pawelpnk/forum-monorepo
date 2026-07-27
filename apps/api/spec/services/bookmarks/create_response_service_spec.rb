RSpec.describe Bookmarks::CreateResponseService do
  describe '#call' do
    subject(:create_bookmark) do
      described_class.new(
        user: user,
        bookmarkable_type: bookmarkable_type,
        bookmarkable_id: bookmarkable_id
      ).call
    end

    let(:user) { create(:user) }
    let(:category) { create(:category) }
    let(:topic) { create(:topic, category: category, title: 'Saved topic') }
    let(:bookmarkable_type) { 'Topic' }
    let(:bookmarkable_id) { topic.id }
    let(:bookmark) { create(:bookmark, user: user, bookmarkable: topic) }
    let(:bookmark_limit_records) do
      create_list(:topic, 20, category: category).map do |saved_topic|
        create(:bookmark, user: user, bookmarkable: saved_topic)
      end
    end

    it 'creates bookmark and returns created status' do
      response = nil

      expect do
        response = create_bookmark
      end.to change(Bookmark, :count).by(1)

      expect(response[:status]).to eq(:created)
      expect(response[:payload][:bookmark]).to include(type: 'Topic', id: topic.id, title: 'Saved topic')
    end

    it 'returns ok status for existing bookmark without duplicating' do
      bookmark

      expect do
        expect(create_bookmark).to include(status: :ok)
      end.not_to change(Bookmark, :count)
    end

    it 'builds bookmark payload with the item builder' do
      item_payload = { type: 'Topic', id: topic.id }
      item_builder = instance_double(Bookmarks::ItemBuilder, call: item_payload)

      allow(Bookmarks::ItemBuilder).to receive(:new).and_return(item_builder)

      expect(create_bookmark[:payload]).to eq(bookmark: item_payload)
      expect(Bookmarks::ItemBuilder).to have_received(:new).with(bookmark: user.bookmarks.find_by!(bookmarkable: topic))
      expect(item_builder).to have_received(:call)
    end

    it 'enforces bookmark limit' do
      bookmark_limit_records

      expect do
        create_bookmark
      end.to raise_error(ForbiddenError, 'Bookmark limit reached')

      expect(user.bookmarks.count).to eq(20)
    end
  end
end
