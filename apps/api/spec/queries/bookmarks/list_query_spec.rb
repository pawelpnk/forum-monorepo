RSpec.describe Bookmarks::ListQuery do
  describe '#call' do
    let(:user) { create(:user) }
    let(:other_user) { create(:user) }
    let(:old_topic) { create(:topic, title: 'Old topic') }
    let(:new_topic) { create(:topic, title: 'New topic') }
    let(:other_topic) { create(:topic, title: 'Other topic') }

    it 'returns current user bookmarks newest first' do
      old_bookmark = create(:bookmark, user: user, bookmarkable: old_topic, created_at: 2.days.ago)
      new_bookmark = create(:bookmark, user: user, bookmarkable: new_topic, created_at: 1.day.ago)
      create(:bookmark, user: other_user, bookmarkable: other_topic, created_at: Time.current)

      result = described_class.new(user: user).call

      expect(result).to eq([ new_bookmark, old_bookmark ])
      expect(result).not_to include(have_attributes(user: other_user))
    end
  end
end
